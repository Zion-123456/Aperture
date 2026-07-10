// ============================================================================
// NORMALIZED DATA MODELS
// Provider-agnostic interfaces for the intelligence engine
// ============================================================================

/**
 * Market Snapshot - Aggregated market data at a point in time
 */
export interface MarketSnapshot {
  timestamp: Date;
  indices: {
    name: string;
    value: number;
    change: number;
    changePercent: number;
  }[];
  sectors: {
    name: string;
    performance: number;
    volume: number;
  }[];
  volatility: {
    vix: number;
    historicalVolatility: number;
  };
  sentiment: 'bullish' | 'bearish' | 'neutral';
  summary: string;
}

/**
 * Stock Snapshot - Individual stock data point
 */
export interface StockSnapshot {
  ticker: string;
  name: string;
  sector: string;
  region: string;
  currency: string;
  
  price: number;
  change: number;
  changePercent: number;
  volume: number;
  marketCap: number;
  
  // Valuation metrics
  peRatio: number;
  pbRatio: number;
  psRatio: number;
  evEbitda: number;
  
  // Profitability
  profitMargin: number;
  operatingMargin: number;
  returnOnEquity: number;
  returnOnAssets: number;
  
  // Financial health
  debtToEquity: number;
  currentRatio: number;
  quickRatio: number;
  interestCoverage: number;
  
  // Growth
  revenueGrowth: number;
  earningsGrowth: number;
  
  // Technical
  fiftyTwoWeekHigh: number;
  fiftyTwoWeekLow: number;
  beta: number;
  averageVolume: number;
  
  // Dividends
  dividendYield: number;
  dividendPerShare: number;
  payoutRatio: number;
  
  timestamp: Date;
}

/**
 * Economic Event - Macroeconomic data point
 */
export interface EconomicEvent {
  id: string;
  eventType: EconomicEventType;
  title: string;
  description: string;
  country: string;
  eventDate: Date;
  
  actualValue: number;
  forecastValue: number;
  previousValue: number;
  
  surprise: number; // actual - forecast as percentage
  impact: 'high' | 'medium' | 'low';
  sentiment: 'positive' | 'negative' | 'neutral';
  
  source: string;
  url?: string;
}

export enum EconomicEventType {
  INTEREST_RATE = 'interest_rate',
  INFLATION_CPI = 'inflation_cpi',
  GDP = 'gdp',
  UNEMPLOYMENT = 'unemployment',
  RETAIL_SALES = 'retail_sales',
  MANUFACTURING_PM = 'manufacturing_pm',
  CONSUMER_CONFIDENCE = 'consumer_confidence',
  TRADE_BALANCE = 'trade_balance',
  HOUSING_STARTS = 'housing_starts',
  INDUSTRIAL_PRODUCTION = 'industrial_production',
}

/**
 * Earnings Event - Company earnings report
 */
export interface EarningsEvent {
  id: string;
  ticker: string;
  name: string;
  
  fiscalQuarter: string;
  fiscalYear: number;
  reportDate: Date;
  
  earningsPerShare: number;
  revenue: number;
  
  estimatedEPS: number;
  estimatedRevenue: number;
  
  epsSurprise: number; // percentage
  revenueSurprise: number; // percentage
  
  guidance: string;
  guidanceRange?: {
    low: number;
    high: number;
  };
  
  conferenceCallUrl?: string;
  presentationUrl?: string;
  
  keyHighlights: string[];
  risks: string[];
  opportunities: string[];
}

/**
 * Market Event - Company-specific market event
 */
export interface MarketEvent {
  id: string;
  ticker: string;
  eventType: EventType;
  title: string;
  description: string;
  impact: EventImpact;
  eventDate: Date;
  source: string;
  url?: string;
  createdAt: Date;
}

export enum EventType {
  EARNINGS = 'earnings',
  GUIDANCE = 'guidance',
  PRODUCT_LAUNCH = 'product_launch',
  REGULATORY = 'regulatory',
  MANAGEMENT_CHANGE = 'management_change',
  MERGER_ACQUISITION = 'merger_acquisition',
  SEC_FILING = 'sec_filing',
  ANALYST_RATING = 'analyst_rating',
  OTHER = 'other',
}

export enum EventImpact {
  HIGH_POSITIVE = 'high_positive',
  POSITIVE = 'positive',
  NEUTRAL = 'neutral',
  NEGATIVE = 'negative',
  HIGH_NEGATIVE = 'high_negative',
}

/**
 * Portfolio Analysis - Structured portfolio analysis
 */
export interface PortfolioAnalysis {
  userId: string;
  analyzedAt: Date;
  
  // Overall metrics
  totalValue: number;
  totalReturn: number;
  dailyChange: number;
  dailyChangePercent: number;
  
  // Allocation
  sectorAllocation: {
    sector: string;
    value: number;
    percentage: number;
    targetPercentage?: number;
    deviation: number;
  }[];
  regionAllocation: {
    region: string;
    value: number;
    percentage: number;
  }[];
  assetAllocation: {
    type: 'equity' | 'fixed_income' | 'cash' | 'commodity' | 'other';
    value: number;
    percentage: number;
  }[];
  
  // Risk metrics
  beta: number;
  standardDeviation: number;
  sharpeRatio: number;
  maxDrawdown: number;
  valueAtRisk: number;
  
  // Concentration
  topHoldings: {
    ticker: string;
    name: string;
    value: number;
    percentage: number;
  }[];
  concentrationRisk: 'low' | 'medium' | 'high';
  
  // Performance vs benchmarks
  benchmarkComparison: {
    benchmark: string;
    portfolioReturn: number;
    benchmarkReturn: number;
    excessReturn: number;
  }[];
  
  // Recommendations
  rebalancingNeeded: boolean;
  rebalancingActions: {
    ticker: string;
    action: 'buy' | 'sell' | 'hold';
    targetPercentage: number;
    currentPercentage: number;
    reason: string;
  }[];
}

/**
 * Market Sentiment - Aggregated sentiment analysis
 */
export interface MarketSentiment {
  timestamp: Date;
  overall: 'bullish' | 'bearish' | 'neutral';
  confidence: number; // 0-100
  
  sectorSentiment: {
    sector: string;
    sentiment: 'bullish' | 'bearish' | 'neutral';
    score: number;
    keyDrivers: string[];
  }[];
  
  newsSentiment: {
    positiveCount: number;
    negativeCount: number;
    neutralCount: number;
    averageScore: number;
  };
  
  socialSentiment: {
    positiveCount: number;
    negativeCount: number;
    averageScore: number;
  };
  
  analystSentiment: {
    buyRatings: number;
    holdRatings: number;
    sellRatings: number;
    averageTargetPrice: number;
  };
  
  keyThemes: string[];
  risks: string[];
  opportunities: string[];
}

/**
 * Recommendation - Structured investment recommendation
 */
export type ActionType = 'BUY' | 'SELL' | 'HOLD' | 'WAIT' | 'REBALANCE' | 'AVOID' | 'WATCH';

export type CommitteeMember = 'VALUE_INVESTOR' | 'GROWTH_INVESTOR' | 'MOMENTUM_TRADER' | 'DEFENSIVE_INVESTOR' | 'MACRO_ECONOMIST';

export interface CommitteeVote {
  member: CommitteeMember;
  assetId: string;
  assetName: string;
  actionType: ActionType;
  confidence: number; // 0-100
  reasoning: string;
  supportingEvidence: string[];
  keyRisks: string[];
  targetPrice?: number;
  timeHorizon?: string;
}

export interface ConfidenceBreakdown {
  portfolio: number; // 0-100
  marketData: number; // 0-100
  macro: number; // 0-100
  valuation: number; // 0-100
  earnings: number; // 0-100
}

export interface Recommendation {
  id: string;
  userId: string;
  briefId: string;
  
  assetId: string;
  assetName: string;
  
  actionType: ActionType;
  confidence: number; // 0-100
  
  targetPrice?: number;
  timeHorizon?: string;
  positionSize?: number; // percentage of portfolio
  
  supportingEvidence: {
    category: string;
    point: string;
    strength: 'strong' | 'moderate' | 'weak';
  }[];
  
  keyRisks: {
    risk: string;
    probability: 'high' | 'medium' | 'low';
    impact: 'high' | 'medium' | 'low';
  }[];
  
  alternativeView?: {
    perspective: string;
    reasoning: string;
  };
  
  rationale: string;
  
  executionPlan?: {
    entryPrice?: number;
    stopLoss?: number;
    takeProfit?: number;
    timeframe?: string;
  };
  
  createdAt: Date;
  updatedAt: Date;
}

export interface CommitteeRecommendation {
  committeeVotes: CommitteeVote[];
  finalRecommendation: Recommendation;
  supportingEvidence: string[];
  counterArguments: string[];
  confidenceBreakdown: ConfidenceBreakdown;
  consensusLevel: 'unanimous' | 'strong' | 'moderate' | 'divided';
}

/**
 * Morning Brief - Complete structured morning brief
 */
export interface MorningBrief {
  id: string;
  date: Date;
  userId: string;
  
  // Primary recommendation (from committee)
  recommendation: {
    action: string;
    confidence: number;
    rationale: string;
  };
  
  // Committee recommendations
  committeeRecommendations: CommitteeRecommendation[];
  
  // Confidence breakdown
  confidenceBreakdown: ConfidenceBreakdown;
  
  // Market overview
  marketSummary: {
    snapshot: MarketSnapshot;
    sentiment: MarketSentiment;
    keyEvents: EconomicEvent[];
    summary: string;
  };
  
  // Portfolio analysis
  portfolioSummary: {
    analysis: PortfolioAnalysis;
    summary: string;
    actions: string[];
  };
  
  // Opportunities
  topOpportunity?: {
    ticker: string;
    name: string;
    reason: string;
    entryPoint?: string;
    timeframe?: string;
  };
  
  // Risks
  biggestRisk?: {
    type: string;
    description: string;
    mitigation: string;
  };
  
  // Research completed
  researchCompleted: {
    newsArticlesAnalyzed: number;
    earningsReportsReviewed: number;
    macroEventsConsidered: number;
    portfolioChecked: boolean;
    goalsReviewed: boolean;
    analyzedAt: Date;
  };
  
  // Investment committee view
  investmentCommittee: {
    consensus: string;
    dissentingViews: {
      lens: string;
      view: string;
    }[];
    overallSentiment: 'bullish' | 'bearish' | 'neutral';
  };
  
  // Action checklist
  actionChecklist: string[];
  
  // Questions answered
  questionsAnswered: {
    question: string;
    answer: string;
    confidence: number;
  }[];
  
  // Week ahead
  weekAhead: {
    events: {
      date: Date;
      event: string;
      impact: 'high' | 'medium' | 'low';
      ticker?: string;
    }[];
    focusAreas: string[];
  };
  
  // AI thought process (for Phase 2)
  thoughtProcess?: {
    steps: {
      step: number;
      description: string;
      reasoning: string;
      dataUsed: string[];
    }[];
    confidence: number;
    alternativeConsidered: string[];
  };
  
  // Metadata
  riskFlags: string[];
  sourceCitations: string[];
  generatedAt: Date;
  pipelineVersion: string;
}

/**
 * Analysis Result - Generic analysis result structure
 */
export interface AnalysisResult {
  id: string;
  userId: string;
  analysisType: AnalysisType;
  
  score: number; // 0-100
  riskLevel: 'LOW' | 'MEDIUM' | 'HIGH';
  
  summary: string;
  
  details: {
    [key: string]: any;
  };
  
  analyzedAt: Date;
  briefId?: string;
}

export enum AnalysisType {
  PORTFOLIO = 'portfolio',
  RISK = 'risk',
  DIVERSIFICATION = 'diversification',
  MARKET_EVENT = 'market_event',
  MACRO = 'macro',
  WATCHLIST = 'watchlist',
}

/**
 * Data Provider Interface - Abstract interface for data providers
 */
export interface DataProvider {
  name: string;
  type: 'market_data' | 'news' | 'economic_data' | 'fundamentals' | 'ai_model';
  
  connect(): Promise<void>;
  disconnect(): Promise<void>;
  
  isConnected(): boolean;
  getLastUsed(): Date;
}

export interface MarketDataProvider extends DataProvider {
  type: 'market_data';
  
  getStockSnapshot(ticker: string): Promise<StockSnapshot>;
  getMarketSnapshot(): Promise<MarketSnapshot>;
  getHistoricalData(ticker: string, period: string): Promise<any[]>;
}

export interface NewsProvider extends DataProvider {
  type: 'news';
  
  getNews(tickers?: string[], limit?: number): Promise<any[]>;
  getSentiment(ticker: string): Promise<number>;
}

export interface EconomicDataProvider extends DataProvider {
  type: 'economic_data';
  
  getEconomicEvents(startDate: Date, endDate: Date): Promise<EconomicEvent[]>;
  getEconomicIndicator(type: EconomicEventType): Promise<EconomicEvent>;
}

export interface FundamentalsProvider extends DataProvider {
  type: 'fundamentals';
  
  getCompanyFundamentals(ticker: string): Promise<any>;
  getEarnings(ticker: string): Promise<EarningsEvent[]>;
}
