import { MorningBrief } from '@/types/intelligence';
import { MorningBriefGenerator } from '../engine/morningBriefGenerator';
import { IRecommendationService, IMarketService } from './serviceInterfaces';

export class BriefService {
  private readonly recommendationService: IRecommendationService;
  private readonly marketService: IMarketService;

  constructor(recommendationService: IRecommendationService, marketService: IMarketService) {
    this.recommendationService = recommendationService;
    this.marketService = marketService;
  }

  private static instance: BriefService | null = null;

  static async getInstance(recommendationService?: IRecommendationService, marketService?: IMarketService): Promise<BriefService> {
    if (!BriefService.instance) {
      const resolvedMarket = marketService ?? await (await import('./marketService')).MarketService.getInstance(
        await (await import('../providers/dataProviderService')).DataProviderService.getInstance()
      );
      const resolvedRec = recommendationService ?? await (await import('./recommendationService')).RecommendationService.getInstance(
        undefined,
        resolvedMarket
      );
      BriefService.instance = new BriefService(resolvedRec, resolvedMarket);
    }
    return BriefService.instance;
  }

  static reset(): void {
    BriefService.instance = null;
  }

  async generateMorningBrief(userId: string): Promise<MorningBrief> {
    const repo = (await import('@/lib/db/repo')).default;
    const profile = await repo.getProfile(userId);
    if (!profile) {
      throw new Error('User profile not found');
    }
    
    const holdings = await (await import('./portfolioService')).PortfolioService.getInstance().getPortfolioHoldings(userId);
    const assets = await repo.getAssets();
    const marketEvents = await this.marketService.getEconomicEvents();
    const economicEvents = await this.marketService.getEconomicEvents();
    
    return MorningBriefGenerator.generateMorningBrief(
      profile,
      holdings,
      assets,
      marketEvents,
      economicEvents
    );
  }

  async getTodaysBrief(userId: string): Promise<MorningBrief | null> {
    try {
      return await this.generateMorningBrief(userId);
    } catch (error) {
      console.error('Failed to generate brief:', error);
      return null;
    }
  }

  async getBriefByDate(userId: string, date: Date): Promise<MorningBrief | null> {
    return null;
  }

  async getBriefHistory(userId: string, _limit: number = 30): Promise<MorningBrief[]> {
    return [];
  }

  async saveBrief(brief: MorningBrief): Promise<void> {
    console.log(`Saving brief ${brief.id} for user ${brief.userId}`);
  }

  async getBriefSummary(userId: string) {
    const brief = await this.getTodaysBrief(userId);
    if (!brief) {
      return null;
    }
    
    return {
      date: brief.date,
      recommendation: brief.recommendation,
      confidence: brief.recommendation.confidence,
      marketSummary: brief.marketSummary.summary,
      portfolioSummary: brief.portfolioSummary.summary,
      topOpportunity: brief.topOpportunity,
      biggestRisk: brief.biggestRisk,
      actionChecklist: brief.actionChecklist,
    };
  }

  async getWeekAhead(userId: string) {
    const brief = await this.getTodaysBrief(userId);
    if (!brief) {
      return null;
    }
    
    return brief.weekAhead;
  }
}
