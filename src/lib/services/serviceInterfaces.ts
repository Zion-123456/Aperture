import { Asset, PortfolioHolding } from '@/types/database';
import { StockSnapshot, MarketSnapshot, EconomicEvent } from '@/types/intelligence';
import { MorningBrief, AnalysisResult, CommitteeRecommendation } from '@/types/intelligence';
import { IDataProviderService } from '../providers/interfaces';

export type { IDataProviderService };

/**
 * Market Service Interface
 * The Intelligence Engine depends only on this interface, never on a concrete data source.
 */
export interface IMarketService {
  getAssets(): Promise<Asset[]>;
  getAsset(ticker: string): Promise<Asset | null>;
  getStockSnapshot(ticker: string): Promise<StockSnapshot | null>;
  getMarketSnapshot(): Promise<MarketSnapshot>;
  getEconomicEvents(startDate?: Date, endDate?: Date): Promise<EconomicEvent[]>;
  updateAssetPrices(): Promise<void>;
  getMarketNews(limit?: number): Promise<any[]>;
  getNewsForTicker(ticker: string, limit?: number): Promise<any[]>;
  getEarningsCalendar(startDate?: Date, endDate?: Date): Promise<any[]>;
}

/**
 * Analysis Service Interface
 */
 export interface IAnalysisService {
  runAllAnalysis(userId: string): Promise<{
    portfolio?: AnalysisResult;
    risk?: AnalysisResult;
    diversification?: AnalysisResult;
    macro?: AnalysisResult;
    watchlist?: AnalysisResult;
  }>;
  runAnalysis(userId: string, analysisType: any): Promise<AnalysisResult>;
}

/**
 * Portfolio Service Interface
 */
export interface IPortfolioService {
  getPortfolioHoldings(userId: string): Promise<PortfolioHolding[]>;
  addHolding(holding: any): Promise<PortfolioHolding>;
  updateHolding(id: string, updates: any): Promise<PortfolioHolding | null>;
  deleteHolding(id: string): Promise<boolean>;
  analyzePortfolio(userId: string): Promise<any>;
  getPortfolioSummary(userId: string): Promise<any>;
}

/**
 * Recommendation Service Interface
 */
export interface IRecommendationService {
  generateRecommendations(userId: string): Promise<CommitteeRecommendation[]>;
  getPrimaryRecommendation(userId: string): Promise<string>;
  getRecommendationsForBrief(briefId: string): Promise<CommitteeRecommendation[]>;
  saveRecommendations(recommendations: CommitteeRecommendation[]): Promise<void>;
  getRecommendationHistory(userId: string, limit?: number): Promise<any[]>;
}

/**
 * Brief Service Interface
 */
export interface IBriefService {
  generateMorningBrief(userId: string): Promise<MorningBrief>;
  getTodaysBrief(userId: string): Promise<MorningBrief | null>;
  getBriefByDate(userId: string, date: Date): Promise<MorningBrief | null>;
  getBriefHistory(userId: string, limit?: number): Promise<MorningBrief[]>;
  saveBrief(brief: MorningBrief): Promise<void>;
  getBriefSummary(userId: string): Promise<any>;
  getWeekAhead(userId: string): Promise<any>;
}
