import { IDataProviderResolver, IDataProviderService, NewsItem, NewsSentiment, CompanyFundamentals, CompanyProfile, FinancialStatements, KeyRatios } from './interfaces';
import { StockSnapshot, MarketSnapshot, EconomicEvent, EarningsEvent } from '@/types/intelligence';
import { CacheService } from './cache/cacheService';
import { DataSyncTracker } from './sync/dataSyncStatus';

export class DataProviderService implements IDataProviderService {
  private readonly resolver: IDataProviderResolver;

  constructor(resolver: IDataProviderResolver) {
    this.resolver = resolver;
  }

  private static singleton: DataProviderService | null = null;

  static async getInstance(resolver?: IDataProviderResolver): Promise<DataProviderService> {
    if (!DataProviderService.singleton) {
      const resolved = resolver ?? (await import('./factory')).ProviderFactory.getInstance();
      DataProviderService.singleton = new DataProviderService(resolved);
    }
    return DataProviderService.singleton;
  }

  static reset(): void {
    DataProviderService.singleton = null;
  }

  private async trackProviderCall<T>(
    providerName: string,
    domain: string,
    fn: () => Promise<T>,
    fallback: T
  ): Promise<T> {
    const start = Date.now();
    try {
      const result = await fn();
      const latency = Date.now() - start;
      const count = Array.isArray(result) ? result.length : result ? 1 : 0;
      if (count > 0) {
        DataSyncTracker.getInstance().recordSuccess(providerName, domain, latency, count);
      } else {
        DataSyncTracker.getInstance().recordFailure(providerName, domain, 'No data returned', count);
      }
      return result;
    } catch (error) {
      DataSyncTracker.getInstance().recordFailure(providerName, domain, error instanceof Error ? error.message : 'Unknown error', 0);
      return fallback;
    }
  }

  async getStockSnapshot(ticker: string): Promise<StockSnapshot | null> {
    const cacheKey = `market:snapshot:${ticker.toUpperCase()}`;

    try {
      return await CacheService.getOrSet(
        cacheKey,
        async () => {
          const provider = await this.resolver.getMarketDataProvider();
          return provider.getStockSnapshot(ticker);
        },
        300000
      );
    } catch (error) {
      console.warn(`[DataProviderService] Failed to get snapshot for ${ticker}:`, error);
      return CacheService.getStale<StockSnapshot>(cacheKey);
    }
  }

  async getStockSnapshots(tickers: string[]): Promise<StockSnapshot[]> {
    const results = await Promise.allSettled(
      tickers.map(ticker => this.getStockSnapshot(ticker))
    );

    return results
      .filter((r): r is PromiseFulfilledResult<StockSnapshot> => r.status === 'fulfilled' && r.value !== null)
      .map(r => r.value);
  }

  async getMarketSnapshot(): Promise<MarketSnapshot | null> {
    const cacheKey = 'market:snapshot:indices';

    try {
      return await CacheService.getOrSet(
        cacheKey,
        async () => {
          const provider = await this.resolver.getMarketDataProvider();
          return provider.getMarketSnapshot();
        },
        300000
      );
    } catch (error) {
      console.warn('[DataProviderService] Failed to get market snapshot:', error);
      return CacheService.getStale<MarketSnapshot>(cacheKey);
    }
  }

  async getHistoricalPrices(
    ticker: string,
    startDate: Date,
    endDate: Date
  ): Promise<Array<{ date: Date; price: number; volume: number }>> {
    const cacheKey = `market:historical:${ticker.toUpperCase()}:${startDate.toISOString().split('T')[0]}:${endDate.toISOString().split('T')[0]}`;

    try {
      return await CacheService.getOrSet(
        cacheKey,
        async () => {
          const provider = await this.resolver.getMarketDataProvider();
          return provider.getHistoricalPrices(ticker, startDate, endDate);
        },
        86400000
      );
    } catch (error) {
      console.warn(`[DataProviderService] Failed to get historical prices for ${ticker}:`, error);
      return CacheService.getStale<Array<{ date: Date; price: number; volume: number }>>(cacheKey) || [];
    }
  }

  async getNewsForTicker(ticker: string, limit?: number): Promise<NewsItem[]> {
    const cacheKey = `news:ticker:${ticker.toUpperCase()}`;

    try {
      return await CacheService.getOrSet(
        cacheKey,
        async () => {
          const provider = await this.resolver.getNewsProvider();
          return provider.getNewsForTicker(ticker, limit);
        },
        600000
      );
    } catch (error) {
      console.warn(`[DataProviderService] Failed to get news for ${ticker}:`, error);
      return CacheService.getStale<NewsItem[]>(cacheKey) || [];
    }
  }

  async getMarketNews(limit?: number): Promise<NewsItem[]> {
    const cacheKey = 'news:market';

    try {
      return await CacheService.getOrSet(
        cacheKey,
        async () => {
          const provider = await this.resolver.getNewsProvider();
          return provider.getMarketNews(limit);
        },
        600000
      );
    } catch (error) {
      console.warn('[DataProviderService] Failed to get market news:', error);
      return CacheService.getStale<NewsItem[]>(cacheKey) || [];
    }
  }

  async getNewsSentiment(ticker: string): Promise<NewsSentiment | null> {
    const cacheKey = `news:sentiment:${ticker.toUpperCase()}`;

    try {
      return await CacheService.getOrSet(
        cacheKey,
        async () => {
          const provider = await this.resolver.getNewsProvider();
          return provider.getNewsSentiment(ticker);
        },
        600000
      );
    } catch (error) {
      console.warn(`[DataProviderService] Failed to get sentiment for ${ticker}:`, error);
      return CacheService.getStale<NewsSentiment>(cacheKey);
    }
  }

  async getCompanyFundamentals(ticker: string): Promise<CompanyFundamentals | null> {
    const cacheKey = `fundamentals:${ticker.toUpperCase()}`;

    try {
      return await CacheService.getOrSet(
        cacheKey,
        async () => {
          const provider = await this.resolver.getFundamentalsProvider();
          return provider.getCompanyFundamentals(ticker);
        },
        86400000
      );
    } catch (error) {
      console.warn(`[DataProviderService] Failed to get fundamentals for ${ticker}:`, error);
      return CacheService.getStale<CompanyFundamentals>(cacheKey);
    }
  }

  async getCompanyProfile(ticker: string): Promise<CompanyProfile | null> {
    const cacheKey = `fundamentals:profile:${ticker.toUpperCase()}`;

    try {
      return await CacheService.getOrSet(
        cacheKey,
        async () => {
          const provider = await this.resolver.getFundamentalsProvider();
          return provider.getCompanyProfile(ticker);
        },
        86400000 * 7
      );
    } catch (error) {
      console.warn(`[DataProviderService] Failed to get profile for ${ticker}:`, error);
      return CacheService.getStale<CompanyProfile>(cacheKey);
    }
  }

  async getFinancialStatements(ticker: string): Promise<FinancialStatements | null> {
    const cacheKey = `fundamentals:financials:${ticker.toUpperCase()}`;

    try {
      return await CacheService.getOrSet(
        cacheKey,
        async () => {
          const provider = await this.resolver.getFundamentalsProvider();
          return provider.getFinancialStatements(ticker);
        },
        86400000 * 7
      );
    } catch (error) {
      console.warn(`[DataProviderService] Failed to get financial statements for ${ticker}:`, error);
      return CacheService.getStale<FinancialStatements>(cacheKey);
    }
  }

  async getKeyRatios(ticker: string): Promise<KeyRatios | null> {
    const cacheKey = `fundamentals:ratios:${ticker.toUpperCase()}`;

    try {
      return await CacheService.getOrSet(
        cacheKey,
        async () => {
          const provider = await this.resolver.getFundamentalsProvider();
          return provider.getKeyRatios(ticker);
        },
        86400000
      );
    } catch (error) {
      console.warn(`[DataProviderService] Failed to get key ratios for ${ticker}:`, error);
      return CacheService.getStale<KeyRatios>(cacheKey);
    }
  }

  async getEconomicEvents(startDate: Date, endDate: Date): Promise<EconomicEvent[]> {
    const cacheKey = `economic:events:${startDate.toISOString().split('T')[0]}:${endDate.toISOString().split('T')[0]}`;

    try {
      return await CacheService.getOrSet(
        cacheKey,
        async () => {
          const provider = await this.resolver.getEconomicCalendarProvider();
          return provider.getEconomicEvents(startDate, endDate);
        },
        3600000
      );
    } catch (error) {
      console.warn('[DataProviderService] Failed to get economic events:', error);
      return CacheService.getStale<EconomicEvent[]>(cacheKey) || [];
    }
  }

  async getEconomicIndicator(indicator: string): Promise<EconomicEvent | null> {
    const cacheKey = `economic:indicator:${indicator.toUpperCase()}`;

    try {
      return await CacheService.getOrSet(
        cacheKey,
        async () => {
          const provider = await this.resolver.getEconomicCalendarProvider();
          return provider.getEconomicIndicator(indicator);
        },
        3600000
      );
    } catch (error) {
      console.warn(`[DataProviderService] Failed to get indicator ${indicator}:`, error);
      return CacheService.getStale<EconomicEvent>(cacheKey);
    }
  }

  async getEarningsCalendar(startDate: Date, endDate: Date): Promise<EarningsEvent[]> {
    const cacheKey = `earnings:calendar:${startDate.toISOString().split('T')[0]}:${endDate.toISOString().split('T')[0]}`;

    try {
      return await CacheService.getOrSet(
        cacheKey,
        async () => {
          const provider = await this.resolver.getEarningsProvider();
          return provider.getEarningsCalendar(startDate, endDate);
        },
        3600000
      );
    } catch (error) {
      console.warn('[DataProviderService] Failed to get earnings calendar:', error);
      return CacheService.getStale<EarningsEvent[]>(cacheKey) || [];
    }
  }

  async getEarningsData(ticker: string): Promise<EarningsEvent | null> {
    const cacheKey = `earnings:data:${ticker.toUpperCase()}`;

    try {
      return await CacheService.getOrSet(
        cacheKey,
        async () => {
          const provider = await this.resolver.getEarningsProvider();
          return provider.getEarningsData(ticker);
        },
        3600000
      );
    } catch (error) {
      console.warn(`[DataProviderService] Failed to get earnings data for ${ticker}:`, error);
      return CacheService.getStale<EarningsEvent>(cacheKey);
    }
  }

  async fetchMarketDataBatch(tickers: string[]): Promise<{
    snapshots: StockSnapshot[];
    marketSnapshot: MarketSnapshot | null;
    economicEvents: EconomicEvent[];
    earningsCalendar: EarningsEvent[];
    news: NewsItem[];
  }> {
    const [snapshots, marketSnapshot, economicEvents, earningsCalendar, news] = await Promise.all([
      this.getStockSnapshots(tickers),
      this.getMarketSnapshot(),
      this.getEconomicEvents(
        new Date(Date.now() - 30 * 24 * 60 * 60 * 1000),
        new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)
      ),
      this.getEarningsCalendar(new Date(), new Date(Date.now() + 14 * 24 * 60 * 60 * 1000)),
      this.getMarketNews(20),
    ]);

    return { snapshots, marketSnapshot, economicEvents, earningsCalendar, news };
  }

  async warmCache(tickers: string[]): Promise<void> {
    console.log('[DataProviderService] Warming cache for', tickers.length, 'tickers');

    const batchSize = 5;
    for (let i = 0; i < tickers.length; i += batchSize) {
      const batch = tickers.slice(i, i + batchSize);
      await Promise.allSettled([
        ...batch.map(ticker => this.getStockSnapshot(ticker)),
        ...batch.map(ticker => this.getCompanyFundamentals(ticker)),
        ...batch.map(ticker => this.getNewsForTicker(ticker, 5)),
      ]);
    }

    console.log('[DataProviderService] Cache warmed');
  }
}
