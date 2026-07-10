import { MarketDataProvider, FundamentalsProvider, EarningsProvider, CompanyFundamentals, CompanyProfile, FinancialStatements, KeyRatios } from '../interfaces';
import { StockSnapshot, MarketSnapshot, EarningsEvent } from '@/types/intelligence';
import { DataNormalizer } from '../normalization/dataNormalizer';
import { RetryService } from '../retry/retryService';

/**
 * Financial Modeling Prep (FMP) Provider
 * Fetches market data, fundamentals, and earnings via FMP API
 * Environment variable: FMP_API_KEY
 * Rate limit (free tier): 250 calls/day
 */
export class FMPProvider implements MarketDataProvider, FundamentalsProvider, EarningsProvider {
  private readonly baseUrl = 'https://financialmodelingprep.com/api/v3';
  private readonly apiKey: string;

  constructor() {
    this.apiKey = process.env.FMP_API_KEY || '';
  }

  // ─── MarketDataProvider ───────────────────────────────────────

  async getStockSnapshot(ticker: string): Promise<StockSnapshot | null> {
    if (!this.apiKey) return null;

    try {
      return await RetryService.executeWithRetryAndRateLimit(
        () => this.fetchStockSnapshot(ticker),
        { maxRetries: 3, initialDelay: 500 },
        { maxRequestsPerMinute: 10 }
      );
    } catch (error) {
      console.warn(`[FMP] Failed to fetch snapshot for ${ticker}:`, error);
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
      return await RetryService.executeWithRetryAndRateLimit(
        () => this.fetchMarketSnapshot(),
        { maxRetries: 2 },
        { maxRequestsPerMinute: 10 }
      );
    } catch (error) {
      console.warn('[FMP] Failed to fetch market snapshot:', error);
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
        { maxRetries: 2 },
        { maxRequestsPerMinute: 10 }
      );
    } catch (error) {
      console.warn(`[FMP] Failed to fetch historical prices for ${ticker}:`, error);
      return [];
    }
  }

  async isAvailable(): Promise<boolean> {
    return !!this.apiKey;
  }

  // ─── FundamentalsProvider ─────────────────────────────────────

  async getCompanyFundamentals(ticker: string): Promise<CompanyFundamentals | null> {
    if (!this.apiKey) return null;

    try {
      return await RetryService.executeWithRetryAndRateLimit(
        () => this.fetchCompanyFundamentals(ticker),
        { maxRetries: 2 },
        { maxRequestsPerMinute: 10 }
      );
    } catch (error) {
      console.warn(`[FMP] Failed to fetch fundamentals for ${ticker}:`, error);
      return null;
    }
  }

  async getCompanyProfile(ticker: string): Promise<CompanyProfile | null> {
    if (!this.apiKey) return null;

    try {
      return await RetryService.executeWithRetryAndRateLimit(
        () => this.fetchCompanyProfile(ticker),
        { maxRetries: 2 },
        { maxRequestsPerMinute: 10 }
      );
    } catch (error) {
      console.warn(`[FMP] Failed to fetch profile for ${ticker}:`, error);
      return null;
    }
  }

  async getFinancialStatements(ticker: string): Promise<FinancialStatements | null> {
    if (!this.apiKey) return null;

    try {
      return await RetryService.executeWithRetryAndRateLimit(
        () => this.fetchFinancialStatements(ticker),
        { maxRetries: 2 },
        { maxRequestsPerMinute: 10 }
      );
    } catch (error) {
      console.warn(`[FMP] Failed to fetch financial statements for ${ticker}:`, error);
      return null;
    }
  }

  async getKeyRatios(ticker: string): Promise<KeyRatios | null> {
    if (!this.apiKey) return null;

    try {
      return await RetryService.executeWithRetryAndRateLimit(
        () => this.fetchKeyRatios(ticker),
        { maxRetries: 2 },
        { maxRequestsPerMinute: 10 }
      );
    } catch (error) {
      console.warn(`[FMP] Failed to fetch key ratios for ${ticker}:`, error);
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
        { maxRequestsPerMinute: 10 }
      );
    } catch (error) {
      console.warn('[FMP] Failed to fetch earnings calendar:', error);
      return [];
    }
  }

  async getEarningsData(ticker: string): Promise<EarningsEvent | null> {
    if (!this.apiKey) return null;

    try {
      return await RetryService.executeWithRetryAndRateLimit(
        () => this.fetchEarningsData(ticker),
        { maxRetries: 2 },
        { maxRequestsPerMinute: 10 }
      );
    } catch (error) {
      console.warn(`[FMP] Failed to fetch earnings for ${ticker}:`, error);
      return null;
    }
  }

  // ─── Private FMP API Calls ────────────────────────────────────

  private async fetchStockSnapshot(ticker: string): Promise<StockSnapshot | null> {
    const url = `${this.baseUrl}/profile/${encodeURIComponent(ticker)}?apikey=${this.apiKey}`;
    const res = await fetch(url);
    if (!res.ok) return null;

    const raw = await res.json();
    if (!Array.isArray(raw) || raw.length === 0) return null;

    const p = raw[0];
    const price = p.price || 0;
    const changesPct = p.changesPercentage || 0;
    const changeValue = typeof changesPct === 'number' ? (price * changesPct) / 100 : 0;

    return DataNormalizer.normalizeStockSnapshot({
      ticker: p.symbol || ticker.toUpperCase(),
      name: p.companyName || ticker,
      sector: p.sector || 'Other',
      region: p.country || 'US',
      currency: p.currency || 'USD',
      price,
      change: p.changes || changeValue,
      changePercent: changesPct,
      volume: p.volAvg || 0,
      marketCap: p.mktCap || 0,
      peRatio: p.peRatio || p.pe || 0,
      pbRatio: p.priceToBook || 0,
      psRatio: 0,
      evEbitda: 0,
      profitMargin: (p.profitMargin || 0) * 100,
      operatingMargin: (p.operatingMargin || 0) * 100,
      returnOnEquity: (p.returnOnEquity || 0) * 100,
      returnOnAssets: 0,
      debtToEquity: p.debtToEquity || 0,
      currentRatio: p.currentRatio || 0,
      quickRatio: 0,
      interestCoverage: 0,
      revenueGrowth: 0,
      earningsGrowth: 0,
      fiftyTwoWeekHigh: p.range?.high || p.weekHigh52 || 0,
      fiftyTwoWeekLow: p.range?.low || p.weekLow52 || 0,
      beta: p.beta || 1,
      averageVolume: p.volAvg || 0,
      dividendYield: p.lastDiv ? p.lastDiv * 100 : 0,
      dividendPerShare: p.lastDiv || 0,
      payoutRatio: 0,
      timestamp: new Date(),
    });
  }

  private async fetchMarketSnapshot(): Promise<MarketSnapshot> {
    const url = `${this.baseUrl}/quotes/index?apikey=${this.apiKey}`;
    const res = await fetch(url);
    if (!res.ok) {
      return DataNormalizer.normalizeMarketSnapshot({
        timestamp: new Date(),
        indices: [],
        sectors: [],
        volatility: { vix: 0, historicalVolatility: 0 },
        sentiment: 'neutral',
        summary: '',
      });
    }

    const raw = await res.json();
    if (!Array.isArray(raw)) {
      return DataNormalizer.normalizeMarketSnapshot({
        timestamp: new Date(),
        indices: [],
        sectors: [],
        volatility: { vix: 0, historicalVolatility: 0 },
        sentiment: 'neutral',
        summary: '',
      });
    }

    const sp = raw.find((i: any) => i.symbol === '^GSPC' || i.symbol === 'SPY' || i.symbol === 'SPX');
    const nasdaq = raw.find((i: any) => i.symbol === '^IXIC' || i.symbol === 'COMP' || i.symbol === 'QQQ');
    const dow = raw.find((i: any) => i.symbol === '^DJI' || i.symbol === 'DIA');

    return DataNormalizer.normalizeMarketSnapshot({
      timestamp: new Date(),
      indices: [
        { name: 'S&P 500', value: sp?.price || 0, change: sp?.change || 0, changePercent: sp?.changesPercentage || 0 },
        { name: 'NASDAQ', value: nasdaq?.price || 0, change: nasdaq?.change || 0, changePercent: nasdaq?.changesPercentage || 0 },
        { name: 'DOW', value: dow?.price || 0, change: dow?.change || 0, changePercent: dow?.changesPercentage || 0 },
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
    const from = startDate.toISOString().split('T')[0];
    const to = endDate.toISOString().split('T')[0];

    const url = `${this.baseUrl}/historical-price-full/${encodeURIComponent(ticker)}?from=${from}&to=${to}&apikey=${this.apiKey}`;
    const res = await fetch(url);
    if (!res.ok) return [];

    const raw = await res.json();
    const entries = raw.historical || [];
    if (!Array.isArray(entries)) return [];

    return entries.map((item: any) => ({
      date: new Date(item.date),
      price: item.close || 0,
      volume: item.volume || 0,
    }));
  }

  private async fetchCompanyFundamentals(ticker: string): Promise<CompanyFundamentals | null> {
    const profile = await this.fetchCompanyProfile(ticker);
    if (!profile) return null;

    // Fetch key ratios for financial metrics
    const ratios = await this.fetchKeyRatios(ticker);
    const vr = ratios?.valuationRatios;

    return {
      ticker: ticker.toUpperCase(),
      marketCap: profile.marketCap,
      peRatio: vr?.peRatio || 0,
      pbRatio: vr?.pbRatio || 0,
      psRatio: vr?.psRatio || 0,
      evEbitda: vr?.evEbitda || 0,
      dividendYield: profile.marketCap > 0 ? 0 : 0,
      dividendPerShare: 0,
      payoutRatio: 0,
      profitMargin: ratios?.profitabilityRatios.profitMargin || 0,
      operatingMargin: ratios?.profitabilityRatios.operatingMargin || 0,
      returnOnEquity: ratios?.profitabilityRatios.returnOnEquity || 0,
      returnOnAssets: ratios?.profitabilityRatios.returnOnAssets || 0,
      debtToEquity: ratios?.leverageRatios.debtToEquity || 0,
      currentRatio: ratios?.liquidityRatios.currentRatio || 0,
      quickRatio: ratios?.liquidityRatios.quickRatio || 0,
      interestCoverage: ratios?.leverageRatios.interestCoverage || 0,
      revenueGrowth: 0,
      earningsGrowth: 0,
      fiftyTwoWeekHigh: 0,
      fiftyTwoWeekLow: 0,
      beta: 1,
      averageVolume: 0,
      timestamp: new Date(),
    };
  }

  private async fetchCompanyProfile(ticker: string): Promise<CompanyProfile | null> {
    const url = `${this.baseUrl}/profile/${encodeURIComponent(ticker)}?apikey=${this.apiKey}`;
    const res = await fetch(url);
    if (!res.ok) return null;

    const raw = await res.json();
    if (!Array.isArray(raw) || raw.length === 0) return null;

    const p = raw[0];
    return {
      ticker: p.symbol || ticker.toUpperCase(),
      name: p.companyName || ticker,
      sector: p.sector || 'Other',
      industry: p.industry || '',
      country: p.country || 'US',
      currency: p.currency || 'USD',
      description: p.description || '',
      website: p.website || '',
      employees: p.fullTimeEmployees || 0,
      founded: p.ipoDate || '',
      marketCap: p.mktCap || 0,
      timestamp: new Date(),
    };
  }

  private async fetchFinancialStatements(ticker: string): Promise<FinancialStatements | null> {
    // FMP income statement endpoint
    const [incomeRes, balanceRes, cashflowRes] = await Promise.all([
      fetch(`${this.baseUrl}/income-statement/${encodeURIComponent(ticker)}?limit=1&apikey=${this.apiKey}`),
      fetch(`${this.baseUrl}/balance-sheet-statement/${encodeURIComponent(ticker)}?limit=1&apikey=${this.apiKey}`),
      fetch(`${this.baseUrl}/cash-flow-statement/${encodeURIComponent(ticker)}?limit=1&apikey=${this.apiKey}`),
    ]);

    if (!incomeRes.ok) return null;

    const income = await incomeRes.json();
    const balance = balanceRes.ok ? await balanceRes.json() : [];
    const cashflow = cashflowRes.ok ? await cashflowRes.json() : [];

    const inc = Array.isArray(income) && income.length > 0 ? income[0] : null;
    const bal = Array.isArray(balance) && balance.length > 0 ? balance[0] : null;
    const cf = Array.isArray(cashflow) && cashflow.length > 0 ? cashflow[0] : null;

    if (!inc) return null;

    return {
      ticker: ticker.toUpperCase(),
      incomeStatement: {
        revenue: inc.revenue || 0,
        grossProfit: inc.grossProfit || 0,
        operatingIncome: inc.operatingIncome || 0,
        netIncome: inc.netIncome || 0,
        ebitda: inc.ebitda || 0,
        period: `${inc.period || ''} ${inc.calendarYear || inc.date || ''}`.trim(),
      },
      balanceSheet: {
        totalAssets: bal?.totalAssets || 0,
        totalLiabilities: bal?.totalLiabilities || 0,
        shareholdersEquity: bal?.totalShareholderEquity || 0,
        cashAndEquivalents: bal?.cashAndCashEquivalents || 0,
        totalDebt: bal?.totalDebt || 0,
        period: `${bal?.period || ''} ${bal?.calendarYear || ''}`.trim(),
      },
      cashFlow: {
        operatingCashFlow: cf?.operatingCashFlow || 0,
        investingCashFlow: cf?.investingCashFlow || 0,
        financingCashFlow: cf?.financingCashFlow || 0,
        freeCashFlow: cf?.freeCashFlow || 0,
        period: `${cf?.period || ''} ${cf?.calendarYear || ''}`.trim(),
      },
      timestamp: new Date(),
    };
  }

  private async fetchKeyRatios(ticker: string): Promise<KeyRatios | null> {
    const url = `${this.baseUrl}/key-metrics/${encodeURIComponent(ticker)}?limit=1&apikey=${this.apiKey}`;
    const res = await fetch(url);
    if (!res.ok) return null;

    const raw = await res.json();
    if (!Array.isArray(raw) || raw.length === 0) return null;

    const m = raw[0];
    return {
      ticker: ticker.toUpperCase(),
      valuationRatios: {
        peRatio: m.peRatio || 0,
        pbRatio: m.pbRatio || 0,
        psRatio: m.psRatio || 0,
        evEbitda: m.evToEbitda || 0,
        pegRatio: m.pegRatio || 0,
      },
      profitabilityRatios: {
        profitMargin: (m.netProfitMargin || 0) * 100,
        operatingMargin: (m.operatingProfitMargin || 0) * 100,
        returnOnEquity: (m.roe || 0) * 100,
        returnOnAssets: (m.roa || 0) * 100,
      },
      liquidityRatios: {
        currentRatio: m.currentRatio || 0,
        quickRatio: m.quickRatio || 0,
        cashRatio: m.cashRatio || 0,
      },
      leverageRatios: {
        debtToEquity: m.debtToEquity || 0,
        debtToAssets: m.debtToAssets || 0,
        interestCoverage: m.interestCoverage || 0,
      },
      efficiencyRatios: {
        assetTurnover: m.assetTurnover || 0,
        inventoryTurnover: 0,
        receivablesTurnover: 0,
      },
      timestamp: new Date(),
    };
  }

  private async fetchEarningsCalendar(startDate: Date, endDate: Date): Promise<EarningsEvent[]> {
    const from = startDate.toISOString().split('T')[0];
    const to = endDate.toISOString().split('T')[0];

    const url = `${this.baseUrl}/earning_calendar?from=${from}&to=${to}&apikey=${this.apiKey}`;
    const res = await fetch(url);
    if (!res.ok) return [];

    const raw = await res.json();
    if (!Array.isArray(raw)) return [];

    return raw.map((item: any) =>
      DataNormalizer.normalizeEarningsEvent({
        ticker: item.symbol || '',
        name: item.name || item.symbol || '',
        fiscalQuarter: `Q${item.fiscalQuarter || 1}`,
        fiscalYear: item.fiscalYear || new Date().getFullYear(),
        reportDate: item.date || new Date(),
        earningsPerShare: item.eps || item.actualEarningResult || 0,
        revenue: item.revenue || item.actualRevenue || 0,
        estimatedEPS: item.estimatedEps || item.epsEstimated || 0,
        estimatedRevenue: item.estimatedRevenue || 0,
        epsSurprise: item.surprise ? parseFloat((item.surprise * 100).toFixed(2)) : 0,
        revenueSurprise: 0,
        keyHighlights: [],
        risks: [],
        opportunities: [],
      })
    );
  }

  private async fetchEarningsData(ticker: string): Promise<EarningsEvent | null> {
    const url = `${this.baseUrl}/historical/earning_calendar/${encodeURIComponent(ticker)}?limit=1&apikey=${this.apiKey}`;
    const res = await fetch(url);
    if (!res.ok) return null;

    const raw = await res.json();
    if (!Array.isArray(raw) || raw.length === 0) return null;

    const item = raw[0];
    return DataNormalizer.normalizeEarningsEvent({
      ticker: ticker.toUpperCase(),
      name: ticker,
      fiscalQuarter: `Q${item.fiscalQuarter || 1}`,
      fiscalYear: item.fiscalYear || new Date().getFullYear(),
      reportDate: item.date || new Date(),
      earningsPerShare: item.eps || item.actualEarningResult || 0,
      revenue: item.revenue || 0,
      estimatedEPS: item.estimatedEps || 0,
      estimatedRevenue: item.estimatedRevenue || 0,
      epsSurprise: 0,
      revenueSurprise: 0,
      keyHighlights: [],
      risks: [],
      opportunities: [],
    });
  }
}
