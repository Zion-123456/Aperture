import { CommitteeRecommendation } from '@/types/intelligence';
import { InvestmentCommitteeEngine } from '../engine/investmentCommitteeEngine';
import { IAnalysisService, IMarketService } from './serviceInterfaces';

export class RecommendationService {
  private readonly analysisService: IAnalysisService;
  private readonly marketService: IMarketService;

  constructor(analysisService: IAnalysisService, marketService: IMarketService) {
    this.analysisService = analysisService;
    this.marketService = marketService;
  }

  private static instance: RecommendationService | null = null;

  static async getInstance(analysisService?: IAnalysisService, marketService?: IMarketService): Promise<RecommendationService> {
    if (!RecommendationService.instance) {
      const resolvedMarket = marketService ?? await (await import('./marketService')).MarketService.getInstance(
        await (await import('../providers/dataProviderService')).DataProviderService.getInstance()
      );
      const resolvedAnalysis = analysisService ?? await (await import('./analysisService')).AnalysisService.getInstance(resolvedMarket);
      RecommendationService.instance = new RecommendationService(resolvedAnalysis, resolvedMarket);
    }
    return RecommendationService.instance;
  }

  static reset(): void {
    RecommendationService.instance = null;
  }

  async generateRecommendations(userId: string): Promise<CommitteeRecommendation[]> {
    const repo = (await import('@/lib/db/repo')).default;
    const profile = await repo.getProfile(userId);
    if (!profile) {
      throw new Error('User profile not found');
    }
    
    const holdings = await (await import('./portfolioService')).PortfolioService.getInstance().getPortfolioHoldings(userId);
    const assets = await repo.getAssets();
    
    const analysisResults = await this.analysisService.runAllAnalysis(userId);
    
    return InvestmentCommitteeEngine.generateCommitteeRecommendations(
      profile,
      holdings,
      assets,
      analysisResults
    );
  }

  async getPrimaryRecommendation(userId: string): Promise<string> {
    const repo = (await import('@/lib/db/repo')).default;
    const profile = await repo.getProfile(userId);
    if (!profile) {
      throw new Error('User profile not found');
    }
    
    const committeeRecommendations = await this.generateRecommendations(userId);
    return InvestmentCommitteeEngine.getPrimaryRecommendation(committeeRecommendations, profile);
  }

  async getRecommendationsForBrief(briefId: string): Promise<CommitteeRecommendation[]> {
    return [];
  }

  async saveRecommendations(recommendations: CommitteeRecommendation[]): Promise<void> {
    console.log(`Saving ${recommendations.length} committee recommendations to database`);
  }

  async getRecommendationHistory(userId: string, limit: number = 10): Promise<any[]> {
    return [];
  }
}
