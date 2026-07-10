import { MarketDataProvider, NewsProvider, EarningsProvider, NewsItem, NewsSentiment } from '../interfaces';
import { StockSnapshot, MarketSnapshot, EarningsEvent } from '@/types/intelligence';
import { DataNormalizer } from '../normalization/dataNormalizer';
import { RetryService } from '../retry/retryService';

/**
 * Finnhub Provider
 * Fetches market data, news, and earnings data via Finnhub API
 * Environment variable: FINNHUB_API_KEY
 * Rate limit (free tier): 60 calls/minute
 */
export class FinnhubProvider implements MarketDataProvider, NewsProvider, EarningsProvider {
  private readonly baseUrl = 'https://finnhub.io/api/v1';
  private readonly apiKey: string;

  constructor() {
    this.apiKey = process.env.FINNHUB_API_KEY || '';
  }

  // ─── MarketDataProvider ───────────────────────────────────────

  async getStockSnapshot(ticker: string): Promise<StockSnapshot | null> {
    if (!this.apiKey) return null;

    try {
      const data = await RetryService.executeWithRetryAndRateLimit(
        () => this.fetchStockSnapshot(ticker),
        { maxRetries: 3, initialDelay: 500 },
        { maxRequestsPerMinute: 55 }
      );
      return data;
    } catch (error) {
      console.warn(`[Finnhub] Failed to fetch snapshot for ${ticker}:`, error);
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
    if (!this.apiKey) return null;

    try {
      const data = await RetryService.executeWithRetryAndRateLimit(
        () => this.fetchMarketSnapshot(),
        { maxRetries: 2 },
        { maxRequestsPerMinute: 55 }
      );
      return data;
    } catch (error) {
      console.warn('[Finnhub] Failed to fetch market snapshot:', error);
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
      return await RetryService.executeWithRetryAndRateLimit(
        () => this.fetchHistoricalPrices(ticker, startDate, endDate),
        { maxRetries: 2, initialDelay: 500 },
        { maxRequestsPerMinute: 55 }
      );
    } catch (error) {
      console.warn(`[Finnhub] Failed to fetch historical prices for ${ticker}:`, error);
      return [];
    }
  }

  async isAvailable(): Promise<boolean> {
    return !!this.apiKey;
  }

  // ─── NewsProvider ─────────────────────────────────────────────

  async getNewsForTicker(ticker: string, limit: number = 10): Promise<NewsItem[]> {
    if (!this.apiKey) return [];

    try {
      const items = await RetryService.executeWithRetryAndRateLimit(
        () => this.fetchCompanyNews(ticker),
        { maxRetries: 2 },
        { maxRequestsPerMinute: 55 }
      );
      return items.slice(0, limit);
    } catch (error) {
      console.warn(`[Finnhub] Failed to fetch news for ${ticker}:`, error);
      return [];
    }
  }

  async getMarketNews(limit: number = 10): Promise<NewsItem[]> {
    if (!this.apiKey) return [];

    try {
      const items = await RetryService.executeWithRetryAndRateLimit(
        () => this.fetchGeneralNews(),
        { maxRetries: 2 },
        { maxRequestsPerMinute: 55 }
      );
      return items.slice(0, limit);
    } catch (error) {
      console.warn('[Finnhub] Failed to fetch market news:', error);
      return [];
    }
  }

  async getNewsSentiment(ticker: string): Promise<NewsSentiment | null> {
    if (!this.apiKey) return null;

    try {
      return await RetryService.executeWithRetryAndRateLimit(
        () => this.fetchNewsSentiment(ticker),
        { maxRetries: 2 },
        { maxRequestsPerMinute: 55 }
      );
    } catch (error) {
      console.warn(`[Finnhub] Failed to fetch sentiment for ${ticker}:`, error);
      return null;
    }
  }

  // ─── EarningsProvider ─────────────────────────────────────────

  async getEarningsCalendar(startDate: Date, endDate: Date): Promise<EarningsEvent[]> {
    if (!this.apiKey) return [];

    try {
      return await RetryService.executeWithRetryAndRateLimit(
        () => this.fetchEarningsCalendar(startDate, endDate),
        { maxRetries: 2 },
        { maxRequestsPerMinute: 55 }
      );
    } catch (error) {
      console.warn('[Finnhub] Failed to fetch earnings calendar:', error);
      return [];
    }
  }

  async getEarningsData(ticker: string): Promise<EarningsEvent | null> {
    if (!this.apiKey) return null;

    try {
      return await RetryService.executeWithRetryAndRateLimit(
        () => this.fetchEarningsData(ticker),
        { maxRetries: 2 },
        { maxRequestsPerMinute: 55 }
      );
    } catch (error) {
      console.warn(`[Finnhub] Failed to fetch earnings for ${ticker}:`, error);
      return null;
    }
  }

  // ─── Private Helpers ──────────────────────────────────────────

  private async fetchStockSnapshot(ticker: string): Promise<StockSnapshot | null> {
    const [quoteRes, profileRes] = await Promise.all([
      fetch(`${this.baseUrl}/quote?symbol=${encodeURIComponent(ticker)}&token=${this.apiKey}`),
      fetch(`${this.baseUrl}/stock/profile2?symbol=${encodeURIComponent(ticker)}&token=${this.apiKey}`),
    ]);

    if (!quoteRes.ok) return null;

    const quote = await quoteRes.json();
    if (quote.c === undefined || quote.c === 0) return null;

    let profile: any = {};
    if (profileRes.ok) {
      profile = await profileRes.json();
    }

    const price = quote.c;
    const previousClose = quote.pc || price;
    const change = quote.d ?? price - previousClose;
    const changePercent = quote.dp ?? ((change / previousClose) * 100);

    const peRatio = profile.valuation?.trailingPe || 0;
    const pbRatio = profile.valuation?.priceToBook || 0;

    // Fetch default company metrics for additional detail
    let metrics: any = {};
    try {
      const metricsUrl = `${this.baseUrl}/stock/metric?symbol=${encodeURIComponent(ticker)}&metric=all&token=${this.apiKey}`;
      const metricsRes = await fetch(metricsUrl);
      if (metricsRes.ok) {
        metrics = (await metricsRes.json()).metric || {};
      }
    } catch {
      // Metrics are optional
    }

    return DataNormalizer.normalizeStockSnapshot({
      ticker: ticker.toUpperCase(),
      name: profile.name || ticker,
      sector: profile.finnhubIndustry || 'Other',
      region: profile.country || 'US',
      currency: profile.currency || 'USD',
      price,
      change,
      changePercent,
      volume: quote.v || 0,
      marketCap: profile.marketCapitalization ? profile.marketCapitalization * 1000000 : 0,
      peRatio: metrics.peBasicExclExtraTTM || peRatio || 0,
      pbRatio: metrics.priceBookMRQ || pbRatio || 0,
      psRatio: metrics.psTTM || 0,
      evEbitda: metrics.evEbitdaTTM || 0,
      profitMargin: (metrics.profitMargin || 0) * 100,
      operatingMargin: (metrics.operatingMargin || 0) * 100,
      returnOnEquity: (metrics.roeTTM || 0) * 100,
      returnOnAssets: (metrics.roaRFO || 0) * 100,
      debtToEquity: metrics.totalDebtToEquity || 0,
      currentRatio: metrics.currentRatioMRQ || 0,
      quickRatio: metrics.quickRatioMRQ || 0,
      interestCoverage: metrics.interestCoverage || 0,
      revenueGrowth: (metrics.revenueGrowth || 0) * 100,
      earningsGrowth: (metrics.earningsGrowth || 0) * 100,
      fiftyTwoWeekHigh: metrics['52WeekHigh'] || 0,
      fiftyTwoWeekLow: metrics['52WeekLow'] || 0,
      beta: metrics.beta || 1,
      averageVolume: metrics.shareOutstanding || 0,
      dividendYield: (metrics.dividendYieldIndicatedAnnual || 0),
      dividendPerShare: metrics.dividendPerShare || 0,
      payoutRatio: (metrics.payoutRatioTTM || 0) * 100,
      timestamp: new Date(),
    });
  }

  private async fetchMarketSnapshot(): Promise<MarketSnapshot> {
    const indices = [
      { ticker: 'SPY', name: 'S&P 500' },
      { ticker: '^IXIC', name: 'NASDAQ' },
      { ticker: '^DJI', name: 'DOW' },
    ];

    const indexSnapshots = await Promise.all(
      indices.map(idx => this.fetchStockSnapshot(idx.ticker))
    );

    return DataNormalizer.normalizeMarketSnapshot({
      timestamp: new Date(),
      indices: indexSnapshots.map((s, i) => ({
        name: indices[i].name,
        value: s?.price || 0,
        change: s?.change || 0,
        changePercent: s?.changePercent || 0,
      })),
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
    const from = Math.floor(startDate.getTime() / 1000);
    const to = Math.floor(endDate.getTime() / 1000);

    const url = `${this.baseUrl}/stock/candle?symbol=${encodeURIComponent(ticker)}&resolution=D&from=${from}&to=${to}&token=${this.apiKey}`;
    const res = await fetch(url);

    if (!res.ok) return [];

    const data = await res.json();
    if (!data.c || data.s === 'no_data') return [];

    return data.c.map((close: number, i: number) => ({
      date: new Date(data.t[i] * 1000),
      price: close,
      volume: data.v[i] || 0,
    }));
  }

  private async fetchCompanyNews(ticker: string): Promise<NewsItem[]> {
    const today = new Date();
    const weekAgo = new Date(today.getTime() - 7 * 24 * 60 * 60 * 1000);
    const from = weekAgo.toISOString().split('T')[0];
    const to = today.toISOString().split('T')[0];

    const url = `${this.baseUrl}/company-news?symbol=${encodeURIComponent(ticker)}&from=${from}&to=${to}&token=${this.apiKey}`;
    const res = await fetch(url);
    if (!res.ok) return [];

    const raw = await res.json();
    if (!Array.isArray(raw)) return [];

    return raw.slice(0, 50).map((item: any) =>
      DataNormalizer.normalizeNewsItem({
        id: `finnhub-${item.id || Date.now()}`,
        title: item.headline || '',
        description: item.summary || '',
        url: item.url || '',
        source: item.source || 'Finnhub',
        publishedAt: item.datetime ? new Date(item.datetime * 1000) : new Date(),
        ticker: item.related || ticker,
        sentiment: item.sentiment || 'neutral',
        relevanceScore: 0.5,
      })
    );
  }

  private async fetchGeneralNews(): Promise<NewsItem[]> {
    const url = `${this.baseUrl}/news?category=general&token=${this.apiKey}`;
    const res = await fetch(url);
    if (!res.ok) return [];

    const raw = await res.json();
    if (!Array.isArray(raw)) return [];

    return raw.slice(0, 50).map((item: any) =>
      DataNormalizer.normalizeNewsItem({
        id: `finnhub-news-${item.id || Date.now()}`,
        title: item.headline || '',
        description: item.summary || '',
        url: item.url || '',
        source: item.source || 'Finnhub',
        publishedAt: item.datetime ? new Date(item.datetime * 1000) : new Date(),
        sentiment: item.sentiment || 'neutral',
        relevanceScore: 0.5,
      })
    );
  }

  private async fetchNewsSentiment(ticker: string): Promise<NewsSentiment | null> {
    const news = await this.getNewsForTicker(ticker, 50);
    if (news.length === 0) return null;

    const positiveCount = news.filter(n => n.sentiment === 'positive').length;
    const negativeCount = news.filter(n => n.sentiment === 'negative').length;
    const neutralCount = news.filter(n => !n.sentiment || n.sentiment === 'neutral').length;
    const averageScore = (positiveCount - negativeCount) / news.length;

    let overall: 'positive' | 'negative' | 'neutral' = 'neutral';
    if (averageScore > 0.2) overall = 'positive';
    else if (averageScore < -0.2) overall = 'negative';

    return {
      ticker: ticker.toUpperCase(),
      overall,
      score: averageScore,
      articleCount: news.length,
      positiveCount,
      negativeCount,
      neutralCount,
      averageScore,
      timestamp: new Date(),
    };
  }

  private async fetchEarningsCalendar(startDate: Date, endDate: Date): Promise<EarningsEvent[]> {
    const from = startDate.toISOString().split('T')[0];
    const to = endDate.toISOString().split('T')[0];

    const url = `${this.baseUrl}/calendar/earnings?from=${from}&to=${to}&token=${this.apiKey}`;
    const res = await fetch(url);
    if (!res.ok) return [];

    const raw = await res.json();
    const entries = raw.earningsCalendar || [];
    if (!Array.isArray(entries)) return [];

    return entries.map((item: any) =>
      DataNormalizer.normalizeEarningsEvent({
        ticker: item.symbol || '',
        name: item.name || item.symbol || '',
        fiscalQuarter: item.quarter ? `Q${item.quarter}` : 'Q1',
        fiscalYear: item.year || new Date().getFullYear(),
        reportDate: item.date || new Date(),
        earningsPerShare: item.epsActual || 0,
        revenue: item.revenueActual || 0,
        estimatedEPS: item.epsEstimate || 0,
        estimatedRevenue: item.revenueEstimate || 0,
        epsSurprise: item.epsSurprisePercent || 0,
        revenueSurprise: item.revenueSurprisePercent || 0,
        keyHighlights: [],
        risks: [],
        opportunities: [],
      })
    );
  }

  private async fetchEarningsData(ticker: string): Promise<EarningsEvent | null> {
    // Finnhub earnings data endpoint
    const url = `${this.baseUrl}/stock/earnings?symbol=${encodeURIComponent(ticker)}&token=${this.apiKey}`;
    const res = await fetch(url);
    if (!res.ok) return null;

    const raw = await res.json();
    if (!Array.isArray(raw) || raw.length === 0) return null;

    const latest = raw[0];
    return DataNormalizer.normalizeEarningsEvent({
      ticker: ticker.toUpperCase(),
      name: ticker,
      fiscalQuarter: latest.quarter ? `Q${latest.quarter}` : 'Q1',
      fiscalYear: latest.year || new Date().getFullYear(),
      reportDate: new Date() as any,
      earningsPerShare: latest.actual || 0,
      revenue: latest.revenue || 0,
      estimatedEPS: latest.estimate || 0,
      estimatedRevenue: 0,
      epsSurprise: latest.surprisePercent || 0,
      revenueSurprise: 0,
      keyHighlights: [],
      risks: [],
      opportunities: [],
    });
  }
}
