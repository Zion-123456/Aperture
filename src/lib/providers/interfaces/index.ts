import { StockSnapshot, MarketSnapshot, EconomicEvent, EarningsEvent } from '@/types/intelligence';

/**
 * Market Data Provider Interface
 * Fetches real-time and historical market data
 */
export interface MarketDataProvider {
  /**
   * Get current stock price and basic data
   */
  getStockSnapshot(ticker: string): Promise<StockSnapshot | null>;
  
  /**
   * Get multiple stock snapshots
   */
  getStockSnapshots(tickers: string[]): Promise<StockSnapshot[]>;
  
  /**
   * Get market indices snapshot
   */
  getMarketSnapshot(): Promise<MarketSnapshot | null>;
  
  /**
   * Get historical prices for a ticker
   */
  getHistoricalPrices(ticker: string, startDate: Date, endDate: Date): Promise<Array<{ date: Date; price: number; volume: number }>>;
  
  /**
   * Check if provider is available
   */
  isAvailable(): Promise<boolean>;
}

/**
 * News Provider Interface
 * Fetches financial news and sentiment data
 */
export interface NewsProvider {
  /**
   * Get recent news for a specific ticker
   */
  getNewsForTicker(ticker: string, limit?: number): Promise<NewsItem[]>;
  
  /**
   * Get general market news
   */
  getMarketNews(limit?: number): Promise<NewsItem[]>;
  
  /**
   * Get news sentiment for a ticker
   */
  getNewsSentiment(ticker: string): Promise<NewsSentiment | null>;
  
  /**
   * Check if provider is available
   */
  isAvailable(): Promise<boolean>;
}

/**
 * Fundamentals Provider Interface
 * Fetches company fundamental data
 */
export interface FundamentalsProvider {
  /**
   * Get company fundamentals
   */
  getCompanyFundamentals(ticker: string): Promise<CompanyFundamentals | null>;
  
  /**
   * Get company profile
   */
  getCompanyProfile(ticker: string): Promise<CompanyProfile | null>;
  
  /**
   * Get financial statements (income statement, balance sheet, cash flow)
   */
  getFinancialStatements(ticker: string): Promise<FinancialStatements | null>;
  
  /**
   * Get key ratios (P/E, P/B, etc.)
   */
  getKeyRatios(ticker: string): Promise<KeyRatios | null>;
  
  /**
   * Check if provider is available
   */
  isAvailable(): Promise<boolean>;
}

/**
 * Economic Calendar Provider Interface
 * Fetches economic calendar events
 */
export interface EconomicCalendarProvider {
  /**
   * Get economic calendar events
   */
  getEconomicEvents(startDate: Date, endDate: Date): Promise<EconomicEvent[]>;
  
  /**
   * Get specific economic indicator
   */
  getEconomicIndicator(indicator: string): Promise<EconomicEvent | null>;
  
  /**
   * Check if provider is available
   */
  isAvailable(): Promise<boolean>;
}

/**
 * Earnings Provider Interface
 * Fetches earnings calendar and data
 */
export interface EarningsProvider {
  /**
   * Get earnings calendar
   */
  getEarningsCalendar(startDate: Date, endDate: Date): Promise<EarningsEvent[]>;
  
  /**
   * Get earnings data for a specific company
   */
  getEarningsData(ticker: string): Promise<EarningsEvent | null>;
  
  /**
   * Check if provider is available
   */
  isAvailable(): Promise<boolean>;
}

// Supporting types for provider interfaces

export interface NewsItem {
  id: string;
  title: string;
  description: string;
  url: string;
  source: string;
  publishedAt: Date;
  ticker?: string;
  sentiment?: 'positive' | 'negative' | 'neutral';
  relevanceScore?: number;
}

export interface NewsSentiment {
  ticker: string;
  overall: 'positive' | 'negative' | 'neutral';
  score: number; // -1 to 1
  articleCount: number;
  positiveCount: number;
  negativeCount: number;
  neutralCount: number;
  averageScore: number;
  timestamp: Date;
}

export interface CompanyFundamentals {
  ticker: string;
  marketCap: number;
  peRatio: number;
  pbRatio: number;
  psRatio: number;
  evEbitda: number;
  dividendYield: number;
  dividendPerShare: number;
  payoutRatio: number;
  profitMargin: number;
  operatingMargin: number;
  returnOnEquity: number;
  returnOnAssets: number;
  debtToEquity: number;
  currentRatio: number;
  quickRatio: number;
  interestCoverage: number;
  revenueGrowth: number;
  earningsGrowth: number;
  fiftyTwoWeekHigh: number;
  fiftyTwoWeekLow: number;
  beta: number;
  averageVolume: number;
  timestamp: Date;
}

export interface CompanyProfile {
  ticker: string;
  name: string;
  sector: string;
  industry: string;
  country: string;
  currency: string;
  description: string;
  website: string;
  employees: number;
  founded: string;
  marketCap: number;
  timestamp: Date;
}

export interface FinancialStatements {
  ticker: string;
  incomeStatement: {
    revenue: number;
    grossProfit: number;
    operatingIncome: number;
    netIncome: number;
    ebitda: number;
    period: string;
  };
  balanceSheet: {
    totalAssets: number;
    totalLiabilities: number;
    shareholdersEquity: number;
    cashAndEquivalents: number;
    totalDebt: number;
    period: string;
  };
  cashFlow: {
    operatingCashFlow: number;
    investingCashFlow: number;
    financingCashFlow: number;
    freeCashFlow: number;
    period: string;
  };
  timestamp: Date;
}

export interface KeyRatios {
  ticker: string;
  valuationRatios: {
    peRatio: number;
    pbRatio: number;
    psRatio: number;
    evEbitda: number;
    pegRatio: number;
  };
  profitabilityRatios: {
    profitMargin: number;
    operatingMargin: number;
    returnOnEquity: number;
    returnOnAssets: number;
  };
  liquidityRatios: {
    currentRatio: number;
    quickRatio: number;
    cashRatio: number;
  };
  leverageRatios: {
    debtToEquity: number;
    debtToAssets: number;
    interestCoverage: number;
  };
  efficiencyRatios: {
    assetTurnover: number;
    inventoryTurnover: number;
    receivablesTurnover: number;
  };
  timestamp: Date;
}

/**
 * Data Provider Resolver Interface
 *
 * Abstraction for the provider factory/container.
 * The Intelligence Engine and services depend only on this interface.
 * Concrete implementations (ProviderFactory, test doubles, etc.) can be swapped freely.
 */
export interface IDataProviderResolver {
  getMarketDataProvider(): Promise<MarketDataProvider>;
  getNewsProvider(): Promise<NewsProvider>;
  getFundamentalsProvider(): Promise<FundamentalsProvider>;
  getEconomicCalendarProvider(): Promise<EconomicCalendarProvider>;
  getEarningsProvider(): Promise<EarningsProvider>;
  reset(): void;
}

/**
 * Data Provider Service Interface
 *
 * Abstraction for the orchestrating data provider service.
 * Consumers (MarketService, AnalysisService, etc.) depend only on this interface.
 */
export interface IDataProviderService {
  getStockSnapshot(ticker: string): Promise<StockSnapshot | null>;
  getStockSnapshots(tickers: string[]): Promise<StockSnapshot[]>;
  getMarketSnapshot(): Promise<MarketSnapshot | null>;
  getHistoricalPrices(ticker: string, startDate: Date, endDate: Date): Promise<Array<{ date: Date; price: number; volume: number }>>;
  getNewsForTicker(ticker: string, limit?: number): Promise<NewsItem[]>;
  getMarketNews(limit?: number): Promise<NewsItem[]>;
  getNewsSentiment(ticker: string): Promise<NewsSentiment | null>;
  getCompanyFundamentals(ticker: string): Promise<CompanyFundamentals | null>;
  getCompanyProfile(ticker: string): Promise<CompanyProfile | null>;
  getFinancialStatements(ticker: string): Promise<FinancialStatements | null>;
  getKeyRatios(ticker: string): Promise<KeyRatios | null>;
  getEconomicEvents(startDate: Date, endDate: Date): Promise<EconomicEvent[]>;
  getEconomicIndicator(indicator: string): Promise<EconomicEvent | null>;
  getEarningsCalendar(startDate: Date, endDate: Date): Promise<EarningsEvent[]>;
  getEarningsData(ticker: string): Promise<EarningsEvent | null>;
  fetchMarketDataBatch(tickers: string[]): Promise<{
    snapshots: StockSnapshot[];
    marketSnapshot: MarketSnapshot | null;
    economicEvents: EconomicEvent[];
    earningsCalendar: EarningsEvent[];
    news: NewsItem[];
  }>;
  warmCache(tickers: string[]): Promise<void>;
}
