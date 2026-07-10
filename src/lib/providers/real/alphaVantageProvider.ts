import { MarketDataProvider } from '../interfaces';
import { StockSnapshot, MarketSnapshot } from '@/types/intelligence';
import { DataNormalizer } from '../normalization/dataNormalizer';
import { RetryService } from '../retry/retryService';

/**
 * Alpha Vantage Market Data Provider
 * Fetches real-time and historical market data via Alpha Vantage API
 * Environment variable: ALPHA_VANTAGE_API_KEY
 * Rate limit (free tier): 5 calls/minute, 500 calls/day
 */
export class AlphaVantageProvider implements MarketDataProvider {
  private readonly baseUrl = 'https://www.alphavantage.co/query';
  private readonly apiKey: string;

  constructor() {
    this.apiKey = process.env.ALPHA_VANTAGE_API_KEY || '';
  }

  async getStockSnapshot(ticker: string): Promise<StockSnapshot | null> {
    if (!this.apiKey) return null;

    try {
      const data = await RetryService.executeWithRetryAndRateLimit(
        () => this.fetchQuote(ticker),
        { maxRetries: 2, initialDelay: 1000 },
        { maxRequestsPerMinute: 4 }
      );
      return data;
    } catch (error) {
      console.warn(`[AlphaVantage] Failed to fetch snapshot for ${ticker}:`, error);
      return null;
    }
  }

  async getStockSnapshots(tickers: string[]): Promise<StockSnapshot[]> {
    const snapshots = await Promise.all(
      tickers.map(ticker => this.getStockSnapshot(ticker))
    );
    return snapshots.filter((s): s is StockSnapshot => s !== null);
  }

  async getMarketSnapshot(): Promise<MarketSnapshot | null> {
    try {
      const data = await RetryService.executeWithRetryAndRateLimit(
        () => this.fetchMarketSnapshot(),
        { maxRetries: 2 },
        { maxRequestsPerMinute: 4 }
      );
      return data;
    } catch (error) {
      console.warn('[AlphaVantage] Failed to fetch market snapshot:', error);
      return null;
    }
  }

  async getHistoricalPrices(
    ticker: string,
    startDate: Date,
    endDate: Date
  ): Promise<Array<{ date: Date; price: number; volume: number }>> {
    if (!this.apiKey) return [];

    try {
      const data = await RetryService.executeWithRetryAndRateLimit(
        () => this.fetchHistoricalPrices(ticker, startDate, endDate),
        { maxRetries: 2, initialDelay: 1000 },
        { maxRequestsPerMinute: 4 }
      );
      return data;
    } catch (error) {
      console.warn(`[AlphaVantage] Failed to fetch historical prices for ${ticker}:`, error);
      return [];
    }
  }

  async isAvailable(): Promise<boolean> {
    return !!this.apiKey;
  }

  private async fetchQuote(ticker: string): Promise<StockSnapshot | null> {
    const url = `${this.baseUrl}?function=GLOBAL_QUOTE&symbol=${encodeURIComponent(ticker)}&apikey=${this.apiKey}`;
    const response = await fetch(url);
    if (!response.ok) return null;

    const raw = await response.json();
    const quote = raw['Global Quote'];
    if (!quote || quote['01. symbol'] === undefined) return null;

    // Also fetch overview for fundamentals data
    const overviewUrl = `${this.baseUrl}?function=OVERVIEW&symbol=${encodeURIComponent(ticker)}&apikey=${this.apiKey}`;
    let overview: any = {};
    try {
      const overviewRes = await fetch(overviewUrl);
      if (overviewRes.ok) {
        overview = await overviewRes.json();
      }
    } catch {
      // Overview is optional
    }

    const price = parseFloat(quote['05. price']) || 0;
    const change = parseFloat(quote['09. change']) || 0;
    const changePercent = parseFloat((quote['10. change percent'] || '0%').replace('%', '')) || 0;

    return DataNormalizer.normalizeStockSnapshot({
      ticker: ticker.toUpperCase(),
      name: overview.Name || ticker,
      sector: overview.Sector || 'Other',
      region: 'US',
      currency: 'USD',
      price,
      change,
      changePercent,
      volume: parseInt(quote['06. volume']) || 0,
      marketCap: overview.MarketCapitalization ? parseFloat(overview.MarketCapitalization) : 0,
      peRatio: overview.TrailingPE ? parseFloat(overview.TrailingPE) : 0,
      pbRatio: overview.PriceToBookRatio ? parseFloat(overview.PriceToBookRatio) : 0,
      psRatio: overview.PriceToSalesRatioTTM ? parseFloat(overview.PriceToSalesRatioTTM) : 0,
      evEbitda: overview.EVToEBITDA ? parseFloat(overview.EVToEBITDA) : 0,
      profitMargin: overview.ProfitMargin ? parseFloat(overview.ProfitMargin) * 100 : 0,
      operatingMargin: overview.OperatingMarginTTM ? parseFloat(overview.OperatingMarginTTM) * 100 : 0,
      returnOnEquity: overview.ReturnOnEquityTTM ? parseFloat(overview.ReturnOnEquityTTM) * 100 : 0,
      returnOnAssets: overview.ReturnOnAssetsTTM ? parseFloat(overview.ReturnOnAssetsTTM) * 100 : 0,
      debtToEquity: overview.DebtToEquityRatio ? parseFloat(overview.DebtToEquityRatio) : 0,
      currentRatio: overview.CurrentRatio ? parseFloat(overview.CurrentRatio) : 0,
      quickRatio: 0,
      interestCoverage: 0,
      revenueGrowth: overview.RevenueGrowth ? parseFloat(overview.RevenueGrowth) * 100 : 0,
      earningsGrowth: overview.EarningsGrowth ? parseFloat(overview.EarningsGrowth) * 100 : 0,
      fiftyTwoWeekHigh: overview['52WeekHigh'] ? parseFloat(overview['52WeekHigh']) : 0,
      fiftyTwoWeekLow: overview['52WeekLow'] ? parseFloat(overview['52WeekLow']) : 0,
      beta: overview.Beta ? parseFloat(overview.Beta) : 1,
      averageVolume: parseInt(overview.AverageVolume) || 0,
      dividendYield: overview.DividendYield ? parseFloat(overview.DividendYield) * 100 : 0,
      dividendPerShare: overview.DividendPerShare ? parseFloat(overview.DividendPerShare) : 0,
      payoutRatio: overview.PayoutRatio ? parseFloat(overview.PayoutRatio) * 100 : 0,
      timestamp: new Date(),
    });
  }

  private async fetchMarketSnapshot(): Promise<MarketSnapshot> {
    // Fetch major indices
    const indices = ['SPY', 'QQQ', 'DIA'];
    const indexData = await Promise.all(
      indices.map(ticker => this.fetchQuote(ticker))
    );

    return DataNormalizer.normalizeMarketSnapshot({
      timestamp: new Date(),
      indices: [
        {
          name: 'S&P 500',
          value: indexData[0]?.price || 0,
          change: indexData[0]?.change || 0,
          changePercent: indexData[0]?.changePercent || 0,
        },
        {
          name: 'NASDAQ',
          value: indexData[1]?.price || 0,
          change: indexData[1]?.change || 0,
          changePercent: indexData[1]?.changePercent || 0,
        },
        {
          name: 'DOW',
          value: indexData[2]?.price || 0,
          change: indexData[2]?.change || 0,
          changePercent: indexData[2]?.changePercent || 0,
        },
      ],
      sectors: [],
      volatility: { vix: 0, historicalVolatility: 0 },
      sentiment: 'neutral',
      summary: '',
    });
  }

  private async fetchHistoricalPrices(
    ticker: string,
    startDate: Date,
    endDate: Date
  ): Promise<Array<{ date: Date; price: number; volume: number }>> {
    const url = `${this.baseUrl}?function=TIME_SERIES_DAILY&symbol=${encodeURIComponent(ticker)}&outputsize=full&apikey=${this.apiKey}`;
    const response = await fetch(url);
    if (!response.ok) return [];

    const raw = await response.json();
    const series = raw['Time Series (Daily)'];
    if (!series) return [];

    return Object.entries(series)
      .map(([dateStr, vals]: [string, any]) => ({
        date: new Date(dateStr),
        price: parseFloat(vals['4. close']) || 0,
        volume: parseInt(vals['5. volume']) || 0,
      }))
      .filter(d => d.date >= startDate && d.date <= endDate)
      .sort((a, b) => a.date.getTime() - b.date.getTime());
  }
}
