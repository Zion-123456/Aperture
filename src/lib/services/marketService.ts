import { Asset } from '@/types/database';
import { StockSnapshot, MarketSnapshot, EconomicEvent } from '@/types/intelligence';
import { IDataProviderService, IMarketService } from './serviceInterfaces';
import { DataProviderService } from '../providers/dataProviderService';
import { DataNormalizer } from '../providers/normalization/dataNormalizer';

export class MarketService implements IMarketService {
  private readonly dataProvider: IDataProviderService;

  constructor(dataProvider: IDataProviderService) {
    this.dataProvider = dataProvider;
  }

  private static instance: MarketService | null = null;

  static async getInstance(dataProvider?: IDataProviderService): Promise<MarketService> {
    if (!MarketService.instance) {
      const resolved = dataProvider ?? await DataProviderService.getInstance();
      MarketService.instance = new MarketService(resolved);
    }
    return MarketService.instance;
  }

  static reset(): void {
    MarketService.instance = null;
  }

  async getAssets(): Promise<Asset[]> {
    const repo = (await import('@/lib/db/repo')).default;
    return repo.getAssets();
  }

  async getAsset(ticker: string): Promise<Asset | null> {
    const repo = (await import('@/lib/db/repo')).default;
    const assets = await repo.getAssets();
    return assets.find(a => a.ticker === ticker) || null;
  }

  async getStockSnapshot(ticker: string): Promise<StockSnapshot | null> {
    return this.dataProvider.getStockSnapshot(ticker);
  }

  async getMarketSnapshot(): Promise<MarketSnapshot> {
    const snapshot = await this.dataProvider.getMarketSnapshot();
    if (snapshot) return snapshot;

    const assets = await this.getAssets();
    const avgChange = assets.length > 0
      ? assets.reduce((sum, a) => sum + a.change, 0) / assets.length
      : 0;

    return DataNormalizer.normalizeMarketSnapshot({
      timestamp: new Date(),
      indices: [
        { name: 'S&P 500', value: 4500, change: avgChange, changePercent: avgChange },
        { name: 'NASDAQ', value: 14000, change: avgChange * 1.2, changePercent: avgChange * 1.2 },
        { name: 'DOW', value: 35000, change: avgChange * 0.8, changePercent: avgChange * 0.8 },
      ],
      sectors: this.getSectorPerformance(assets),
      volatility: { vix: 18, historicalVolatility: 16 },
      sentiment: avgChange > 0 ? 'bullish' : 'bearish',
      summary: `Market sentiment is ${avgChange > 0 ? 'bullish' : 'bearish'} with average change of ${avgChange.toFixed(2)}%.`,
    });
  }

  private getSectorPerformance(assets: Asset[]) {
    const sectorMap = new Map<string, number[]>();

    assets.forEach(asset => {
      const sector = asset.sector || 'Other';
      if (!sectorMap.has(sector)) {
        sectorMap.set(sector, []);
      }
      sectorMap.get(sector)!.push(asset.change);
    });

    return Array.from(sectorMap.entries()).map(([sector, changes]) => ({
      name: sector,
      performance: changes.reduce((sum, c) => sum + c, 0) / changes.length,
      volume: 1000000,
    }));
  }

  async getEconomicEvents(startDate?: Date, endDate?: Date): Promise<EconomicEvent[]> {
    const from = startDate || new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
    const to = endDate || new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);
    return this.dataProvider.getEconomicEvents(from, to);
  }

  async updateAssetPrices(): Promise<void> {
    console.log('[MarketService] Updating asset prices from live provider...');
    const repo = (await import('@/lib/db/repo')).default;
    const assets = await repo.getAssets();
    const tickers = assets.map(a => a.ticker);

    const { snapshots } = await this.dataProvider.fetchMarketDataBatch(tickers);

    for (const snapshot of snapshots) {
      const asset = assets.find(a => a.ticker === snapshot.ticker);
      if (!asset) continue;

      const updatedFields = DataNormalizer.normalizeFundamentalsToAsset(
        {
          ticker: snapshot.ticker,
          marketCap: snapshot.marketCap,
          peRatio: snapshot.peRatio,
          dividendYield: snapshot.dividendYield,
          beta: snapshot.beta,
          averageVolume: snapshot.averageVolume,
          pbRatio: 0,
          psRatio: 0,
          evEbitda: 0,
          profitMargin: 0,
          operatingMargin: 0,
          returnOnEquity: 0,
          returnOnAssets: 0,
          debtToEquity: 0,
          currentRatio: 0,
          quickRatio: 0,
          interestCoverage: 0,
          revenueGrowth: 0,
          earningsGrowth: 0,
          fiftyTwoWeekHigh: 0,
          fiftyTwoWeekLow: 0,
          dividendPerShare: 0,
          payoutRatio: 0,
          timestamp: new Date(),
        } as any,
        snapshot.ticker
      );

      asset.price = snapshot.price;
      asset.change = snapshot.changePercent;
      asset.beta = snapshot.beta;
      asset.pe_ratio = snapshot.peRatio;
      asset.dividend_yield = snapshot.dividendYield;
      asset.market_cap = snapshot.marketCap;
      asset.volume = snapshot.volume;
    }

    console.log(`[MarketService] Updated prices for ${snapshots.length} assets`);
  }

  async getMarketNews(limit?: number) {
    return this.dataProvider.getMarketNews(limit);
  }

  async getNewsForTicker(ticker: string, limit?: number) {
    return this.dataProvider.getNewsForTicker(ticker, limit);
  }

  async getEarningsCalendar(startDate?: Date, endDate?: Date) {
    const from = startDate || new Date();
    const to = endDate || new Date(Date.now() + 14 * 24 * 60 * 60 * 1000);
    return this.dataProvider.getEarningsCalendar(from, to);
  }
}
