import { MarketDataProvider, FundamentalsProvider, CompanyFundamentals, CompanyProfile, FinancialStatements, KeyRatios } from '../interfaces';
import { StockSnapshot, MarketSnapshot } from '@/types/intelligence';
import { DataNormalizer } from '../normalization/dataNormalizer';
import { RetryService } from '../retry/retryService';

export class YahooFinanceProvider implements MarketDataProvider, FundamentalsProvider {
  private readonly client: any;
  private readonly cache = new Map<string, { data: any; expiresAt: number }>();

  constructor() {
    this.client = YahooFinanceProvider.createClient();
  }

  private static createClient(): any {
    try {
      const mod = require('yahoo-finance2');
      const YahooFinance = mod.default || mod;
      return new YahooFinance({
        suppressNotices: ['yahooSurvey'],
      });
    } catch {
      console.warn('[YahooFinance] Library not available, using fallback HTTP client');
      return null;
    }
  }

  private createClient(): any {
    try {
      // eslint-disable-next-line @typescript-eslint/no-require-imports
      const mod = require('yahoo-finance2');
      const YahooFinance = mod.default || mod;
      return new YahooFinance({
        suppressNotices: ['yahooSurvey'],
      });
    } catch (error) {
      console.warn('[YahooFinance] Library not available, using fallback HTTP client');
      return null;
    }
  }

  async isAvailable(): Promise<boolean> {
    return this.client !== null;
  }

  // ─── MarketDataProvider ───────────────────────────────────────

  async getStockSnapshot(ticker: string): Promise<StockSnapshot | null> {
    if (!this.client) return null;

    try {
      const data = await RetryService.executeWithRetryAndRateLimit(
        async () => {
          const quote = await this.client.quote(ticker.toUpperCase());
          return this.normalizeYahooQuote(ticker, quote);
        },
        { maxRetries: 2, initialDelay: 1000 },
        { maxRequestsPerMinute: 30 }
      );
      return data;
    } catch (error) {
      console.warn(`[YahooFinance] Failed to fetch snapshot for ${ticker}:`, error);
      return null;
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
    if (!this.client) return null;

    try {
      const data = await RetryService.executeWithRetryAndRateLimit(
        async () => {
          const [spy, qqq, dia] = await Promise.all([
            this.client.quote('SPY'),
            this.client.quote('QQQ'),
            this.client.quote('DIA'),
          ]);

          return DataNormalizer.normalizeMarketSnapshot({
            timestamp: new Date(),
            indices: [
              { name: 'S&P 500', value: spy.regularMarketPrice || 0, change: spy.regularMarketChange || 0, changePercent: spy.regularMarketChangePercent || 0 },
              { name: 'NASDAQ', value: qqq.regularMarketPrice || 0, change: qqq.regularMarketChange || 0, changePercent: qqq.regularMarketChangePercent || 0 },
              { name: 'DOW', value: dia.regularMarketPrice || 0, change: dia.regularMarketChange || 0, changePercent: dia.regularMarketChangePercent || 0 },
            ],
            sectors: [],
            volatility: { vix: 0, historicalVolatility: 0 },
            sentiment: 'neutral',
            summary: '',
          });
        },
        { maxRetries: 2, initialDelay: 1000 },
        { maxRequestsPerMinute: 30 }
      );
      return data;
    } catch (error) {
      console.warn('[YahooFinance] Failed to fetch market snapshot:', error);
      return null;
    }
  }

  async getHistoricalPrices(
    ticker: string,
    startDate: Date,
    endDate: Date
  ): Promise<Array<{ date: Date; price: number; volume: number }>> {
    if (!this.client) return [];

    try {
      const data = await RetryService.executeWithRetryAndRateLimit(
        async () => {
          const result = await this.client.historical(ticker.toUpperCase(), {
            period1: Math.floor(startDate.getTime() / 1000),
            period2: Math.floor(endDate.getTime() / 1000),
            interval: '1d',
          });
          return result.map((item: any) => ({
            date: new Date(item.date),
            price: item.close || 0,
            volume: item.volume || 0,
          }));
        },
        { maxRetries: 2, initialDelay: 1000 },
        { maxRequestsPerMinute: 30 }
      );
      return data;
    } catch (error) {
      console.warn(`[YahooFinance] Failed to fetch historical prices for ${ticker}:`, error);
      return [];
    }
  }

  // ─── FundamentalsProvider ─────────────────────────────────────

  async getCompanyFundamentals(ticker: string): Promise<CompanyFundamentals | null> {
    if (!this.client) return null;

    try {
      const data = await RetryService.executeWithRetryAndRateLimit(
        async () => {
          const summary = await this.client.quoteSummary(ticker.toUpperCase(), {
            modules: ['financialData', 'defaultKeyStatistics', 'balanceSheetHistory', 'incomeStatementHistory', 'cashflowStatementHistory'],
          });
          return this.normalizeYahooFundamentals(ticker, summary);
        },
        { maxRetries: 2, initialDelay: 1000 },
        { maxRequestsPerMinute: 30 }
      );
      return data;
    } catch (error) {
      console.warn(`[YahooFinance] Failed to fetch fundamentals for ${ticker}:`, error);
      return null;
    }
  }

  async getCompanyProfile(ticker: string): Promise<CompanyProfile | null> {
    if (!this.client) return null;

    try {
      const data = await RetryService.executeWithRetryAndRateLimit(
        async () => {
          const summary = await this.client.quoteSummary(ticker.toUpperCase(), {
            modules: ['assetProfile', 'summaryProfile'],
          });
          return this.normalizeYahooProfile(ticker, summary);
        },
        { maxRetries: 2, initialDelay: 1000 },
        { maxRequestsPerMinute: 30 }
      );
      return data;
    } catch (error) {
      console.warn(`[YahooFinance] Failed to fetch profile for ${ticker}:`, error);
      return null;
    }
  }

  async getFinancialStatements(ticker: string): Promise<FinancialStatements | null> {
    if (!this.client) return null;

    try {
      const data = await RetryService.executeWithRetryAndRateLimit(
        async () => {
          const summary = await this.client.quoteSummary(ticker.toUpperCase(), {
            modules: ['incomeStatementHistory', 'balanceSheetHistory', 'cashflowStatementHistory'],
          });
          return this.normalizeYahooFinancialStatements(ticker, summary);
        },
        { maxRetries: 2, initialDelay: 1000 },
        { maxRequestsPerMinute: 30 }
      );
      return data;
    } catch (error) {
      console.warn(`[YahooFinance] Failed to fetch financial statements for ${ticker}:`, error);
      return null;
    }
  }

  async getKeyRatios(ticker: string): Promise<KeyRatios | null> {
    if (!this.client) return null;

    try {
      const data = await RetryService.executeWithRetryAndRateLimit(
        async () => {
          const summary = await this.client.quoteSummary(ticker.toUpperCase(), {
            modules: ['financialData', 'defaultKeyStatistics'],
          });
          return this.normalizeYahooKeyRatios(ticker, summary);
        },
        { maxRetries: 2, initialDelay: 1000 },
        { maxRequestsPerMinute: 30 }
      );
      return data;
    } catch (error) {
      console.warn(`[YahooFinance] Failed to fetch key ratios for ${ticker}:`, error);
      return null;
    }
  }

  // ─── Normalization Helpers ────────────────────────────────────

  private normalizeYahooQuote(ticker: string, quote: any): StockSnapshot {
    const price = quote.regularMarketPrice || quote.price || 0;
    const change = quote.regularMarketChange || 0;
    const changePercent = quote.regularMarketChangePercent || 0;

    return DataNormalizer.normalizeStockSnapshot({
      ticker: ticker.toUpperCase(),
      name: quote.shortName || quote.longName || ticker,
      sector: quote.sector || 'Other',
      region: quote.region || 'US',
      currency: quote.currency || 'USD',
      price,
      change,
      changePercent,
      volume: quote.regularMarketVolume || 0,
      marketCap: quote.marketCap || 0,
      peRatio: quote.trailingPE || 0,
      pbRatio: quote.priceToBook || 0,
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
      fiftyTwoWeekHigh: quote.fiftyTwoWeekHigh || 0,
      fiftyTwoWeekLow: quote.fiftyTwoWeekLow || 0,
      beta: quote.beta || 1,
      averageVolume: quote.averageVolume || 0,
      dividendYield: quote.dividendYield ? quote.dividendYield * 100 : 0,
      dividendPerShare: quote.dividendRate || 0,
      payoutRatio: 0,
      timestamp: new Date(),
    });
  }

  private normalizeYahooFundamentals(ticker: string, summary: any): CompanyFundamentals {
    const fd = summary?.financialData || {};
    const ks = summary?.defaultKeyStatistics || {};

    return DataNormalizer.normalizeCompanyFundamentals({
      ticker: ticker.toUpperCase(),
      marketCap: fd.marketCap || ks.marketCap || 0,
      peRatio: fd.trailingPE || ks.trailingPE || 0,
      pbRatio: fd.priceToBook || ks.priceToBook || 0,
      psRatio: 0,
      evEbitda: 0,
      profitMargin: fd.profitMargins ? fd.profitMargins * 100 : 0,
      operatingMargin: fd.operatingMargins ? fd.operatingMargins * 100 : 0,
      returnOnEquity: fd.returnOnEquity ? fd.returnOnEquity * 100 : 0,
      returnOnAssets: fd.returnOnAssets ? fd.returnOnAssets * 100 : 0,
      debtToEquity: 0,
      currentRatio: fd.currentRatio || 0,
      quickRatio: 0,
      interestCoverage: 0,
      revenueGrowth: fd.revenueGrowth ? fd.revenueGrowth * 100 : 0,
      earningsGrowth: fd.earningsGrowth ? fd.earningsGrowth * 100 : 0,
      fiftyTwoWeekHigh: ks.fiftyTwoWeekHigh || 0,
      fiftyTwoWeekLow: ks.fiftyTwoWeekLow || 0,
      beta: ks.beta || 1,
      averageVolume: ks.averageVolume || 0,
      dividendYield: ks.dividendYield ? ks.dividendYield * 100 : 0,
      dividendPerShare: ks.dividendRate || 0,
      payoutRatio: 0,
      timestamp: new Date(),
    });
  }

  private normalizeYahooProfile(ticker: string, summary: any): CompanyProfile {
    const profile = summary?.assetProfile || summary?.summaryProfile || {};

    return DataNormalizer.normalizeCompanyProfile({
      ticker: ticker.toUpperCase(),
      name: profile.longName || profile.shortName || ticker,
      sector: profile.sector || 'Other',
      industry: profile.industry || '',
      country: profile.country || 'US',
      currency: profile.currency || 'USD',
      description: profile.longBusinessSummary || '',
      website: profile.website || '',
      employees: profile.fullTimeEmployees || 0,
      founded: '',
      marketCap: profile.marketCap || 0,
      timestamp: new Date(),
    });
  }

  private normalizeYahooFinancialStatements(ticker: string, summary: any): FinancialStatements | null {
    const income = summary?.incomeStatementHistory?.incomeStatementHistory?.[0];
    const balance = summary?.balanceSheetHistory?.balanceSheetHistory?.[0];
    const cashflow = summary?.cashflowStatementHistory?.cashflowStatementHistory?.[0];

    if (!income && !balance && !cashflow) return null;

    return {
      ticker: ticker.toUpperCase(),
      incomeStatement: {
        revenue: income?.totalRevenue || 0,
        grossProfit: income?.grossProfit || 0,
        operatingIncome: income?.operatingIncome || 0,
        netIncome: income?.netIncome || 0,
        ebitda: income?.ebitda || 0,
        period: income?.endDate?.fmt || '',
      },
      balanceSheet: {
        totalAssets: balance?.totalAssets || 0,
        totalLiabilities: balance?.totalLiabilities || 0,
        shareholdersEquity: balance?.totalStockholderEquity || 0,
        cashAndEquivalents: balance?.cash || 0,
        totalDebt: balance?.longTermDebt || 0,
        period: balance?.endDate?.fmt || '',
      },
      cashFlow: {
        operatingCashFlow: cashflow?.operatingCashFlow || 0,
        investingCashFlow: cashflow?.investingCashFlow || 0,
        financingCashFlow: cashflow?.financingCashFlow || 0,
        freeCashFlow: cashflow?.freeCashFlow || 0,
        period: cashflow?.endDate?.fmt || '',
      },
      timestamp: new Date(),
    };
  }

  private normalizeYahooKeyRatios(ticker: string, summary: any): KeyRatios {
    const fd = summary?.financialData || {};
    const ks = summary?.defaultKeyStatistics || {};

    return {
      ticker: ticker.toUpperCase(),
      valuationRatios: {
        peRatio: fd.trailingPE || ks.trailingPE || 0,
        pbRatio: fd.priceToBook || ks.priceToBook || 0,
        psRatio: 0,
        evEbitda: 0,
        pegRatio: ks.pegRatio || 0,
      },
      profitabilityRatios: {
        profitMargin: fd.profitMargins ? fd.profitMargins * 100 : 0,
        operatingMargin: fd.operatingMargins ? fd.operatingMargins * 100 : 0,
        returnOnEquity: fd.returnOnEquity ? fd.returnOnEquity * 100 : 0,
        returnOnAssets: fd.returnOnAssets ? fd.returnOnAssets * 100 : 0,
      },
      liquidityRatios: {
        currentRatio: fd.currentRatio || 0,
        quickRatio: 0,
        cashRatio: 0,
      },
      leverageRatios: {
        debtToEquity: 0,
        debtToAssets: 0,
        interestCoverage: 0,
      },
      efficiencyRatios: {
        assetTurnover: 0,
        inventoryTurnover: 0,
        receivablesTurnover: 0,
      },
      timestamp: new Date(),
    };
  }
}
