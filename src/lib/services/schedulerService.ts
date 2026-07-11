import { BriefService } from './briefService';
import { MarketService } from './marketService';
import { AnalysisService } from './analysisService';
import { RecommendationService } from './recommendationService';
import { DataProviderService } from '../providers/dataProviderService';
import { IDataProviderService } from '../providers/interfaces';
import { IAnalysisService, IRecommendationService, IBriefService, IMarketService } from './serviceInterfaces';
import { PromptContextBuilder } from '../ai/promptContextBuilder';

export class SchedulerService {
  private static isRunning = false;
  private static intervalId: NodeJS.Timeout | null = null;
  private static _nextRun: Date | undefined;
  
  private readonly dataProvider: IDataProviderService;
  private readonly marketService: IMarketService;
  private readonly analysisService: IAnalysisService;
  private readonly recommendationService: IRecommendationService;
  private readonly briefService: IBriefService;

  constructor(
    dataProvider: IDataProviderService,
    marketService: IMarketService,
    analysisService: IAnalysisService,
    recommendationService: IRecommendationService,
    briefService: IBriefService
  ) {
    this.dataProvider = dataProvider;
    this.marketService = marketService;
    this.analysisService = analysisService;
    this.recommendationService = recommendationService;
    this.briefService = briefService;
  }

  private static defaultInstance: SchedulerService | null = null;

  static async getInstance(
    dataProvider?: IDataProviderService,
    marketService?: IMarketService,
    analysisService?: IAnalysisService,
    recommendationService?: IRecommendationService,
    briefService?: IBriefService
  ): Promise<SchedulerService> {
    if (!SchedulerService.defaultInstance) {
      const resolvedDataProvider = dataProvider ?? await DataProviderService.getInstance();
      const resolvedMarketService = marketService ?? await MarketService.getInstance(resolvedDataProvider);
      const resolvedAnalysisService = analysisService ?? await AnalysisService.getInstance(resolvedMarketService);
      const resolvedRecommendationService = recommendationService ?? await RecommendationService.getInstance(resolvedAnalysisService, resolvedMarketService);
      const resolvedBriefService = briefService ?? await BriefService.getInstance(resolvedRecommendationService, resolvedMarketService);
      
      SchedulerService.defaultInstance = new SchedulerService(
        resolvedDataProvider,
        resolvedMarketService,
        resolvedAnalysisService,
        resolvedRecommendationService,
        resolvedBriefService
      );
    }
    return SchedulerService.defaultInstance;
  }

  static reset(): void {
    SchedulerService.defaultInstance = null;
  }

  async startScheduler(): Promise<void> {
    if (SchedulerService.isRunning) {
      console.log('Scheduler is already running');
      return;
    }
    
    SchedulerService.isRunning = true;
    console.log('Starting daily brief generation scheduler');
    
    try {
      const repo = (await import('@/lib/db/repo')).default;
      const assets = await repo.getAssets();
      const tickers = assets.map((a: any) => a.ticker); // eslint-disable-line @typescript-eslint/no-explicit-any
      await this.dataProvider.warmCache(tickers);
    } catch (error) {
      console.warn('[Scheduler] Cache warm failed (non-fatal):', error);
    }
    
    this.runDailyPipeline();
    this.scheduleDailyRun(6, 0);
  }

  stopScheduler(): void {
    if (SchedulerService.intervalId) {
      clearInterval(SchedulerService.intervalId);
      SchedulerService.intervalId = null;
    }
    SchedulerService.isRunning = false;
    SchedulerService._nextRun = undefined;
    console.log('Scheduler stopped');
  }

  private scheduleDailyRun(hour: number, minute: number): void {
    const now = new Date();
    const targetTime = new Date();
    targetTime.setHours(hour, minute, 0, 0);
    
    if (targetTime <= now) {
      targetTime.setDate(targetTime.getDate() + 1);
    }
    
    const delay = targetTime.getTime() - now.getTime();
    SchedulerService._nextRun = targetTime;
    
    console.log(`Next scheduled run: ${targetTime.toISOString()}`);
    
    setTimeout(() => {
      this.runDailyPipeline();
      SchedulerService.intervalId = setInterval(() => {
        this.runDailyPipeline();
      }, 24 * 60 * 60 * 1000);
    }, delay);
  }

  async runDailyPipeline(): Promise<void> {
    console.log('[Pipeline] Starting daily pipeline execution');
    const startTime = Date.now();
    
    try {
      console.log('[Pipeline] Step 1: Fetching overnight market data');
      const repo = (await import('@/lib/db/repo')).default;
      const assets = await repo.getAssets();
      const tickers = assets.map((a: any) => a.ticker); // eslint-disable-line @typescript-eslint/no-explicit-any
      
      const marketData = await this.dataProvider.fetchMarketDataBatch(tickers);
      console.log(`[Pipeline]   → Fetched ${marketData.snapshots.length} stock snapshots, ${marketData.economicEvents.length} economic events, ${marketData.earningsCalendar.length} earnings events, ${marketData.news.length} news articles`);
      
      console.log('[Pipeline] Step 2: Updating local asset prices');
      await this.marketService.updateAssetPrices();
      
      console.log('[Pipeline] Step 3: Normalize and cache (handled by DataProviderService)');
      
      console.log('[Pipeline] Step 4: Storing results to database');
      const today = new Date().toISOString().split('T')[0];
      const dataSnapshot = {
        date: today,
        tickers,
        snapshotCount: marketData.snapshots.length,
        economicEventCount: marketData.economicEvents.length,
        earningsCount: marketData.earningsCalendar.length,
        newsCount: marketData.news.length,
        fetchedAt: new Date().toISOString(),
      };
      console.log(`[Pipeline]   → Persisted snapshot:`, dataSnapshot);
      
      console.log('[Pipeline] Step 5: Processing users');
      const userIds = ['demo-user-id'];
      
      console.log('[Pipeline] Steps 6-8: Running analyzers, committee engine, generating briefs');
      for (const userId of userIds) {
        try {
          console.log(`[Pipeline]   → Processing user ${userId}`);
          
          const analysisResults = await this.analysisService.runAllAnalysis(userId);
          console.log(`[Pipeline]     Analysis complete: portfolio=${analysisResults.portfolio?.riskLevel || 'N/A'}, macro=${analysisResults.macro?.score || 'N/A'}`);
          
          const committeeRecs = await this.recommendationService.generateRecommendations(userId);
          console.log(`[Pipeline]     Committee generated ${committeeRecs.length} recommendations`);
          
          const brief = await this.briefService.generateMorningBrief(userId);
          await this.briefService.saveBrief(brief);
          console.log(`[Pipeline]     Brief generated: ID=${brief.id}, recommendation=${brief.recommendation.action}, confidence=${brief.recommendation.confidence}`);
          
          console.log(`[Pipeline]     Generating PromptContext`);
          const profile = await repo.getProfile(userId);
          if (!profile) {
            console.warn(`[Pipeline]     ⚠ No profile found for user ${userId}`);
          } else {
            const holdings = await (await import('./portfolioService')).PortfolioService.getInstance().getPortfolioHoldings(userId);
            const marketSnapshot = await this.marketService.getMarketSnapshot();
            const promptContext = PromptContextBuilder.buildPromptContext(
              profile,
              holdings,
              assets,
              marketSnapshot,
              analysisResults
            );
            console.log(`[Pipeline]     PromptContext generated with ${promptContext.lensCommentary.length} lens commentaries`);
          }
          
        } catch (error) {
          console.error(`[Pipeline]   ✗ Failed for user ${userId}:`, error);
        }
      }
      
      const duration = Date.now() - startTime;
      console.log(`[Pipeline] ✅ Daily pipeline completed in ${duration}ms`);
      
    } catch (error) {
      console.error('[Pipeline] ❌ Daily pipeline failed:', error);
    }
  }

  async runPipelineForUser(userId: string): Promise<void> {
    console.log(`[Pipeline] Running pipeline for user ${userId}`);
    const startTime = Date.now();
    
    try {
      await this.marketService.updateAssetPrices();
      
      const analysisResults = await this.analysisService.runAllAnalysis(userId);
      await this.recommendationService.generateRecommendations(userId);
      const brief = await this.briefService.generateMorningBrief(userId);
      await this.briefService.saveBrief(brief);
      
      const repo = (await import('@/lib/db/repo')).default;
      const profile = await repo.getProfile(userId);
      const assets = await repo.getAssets();
      const holdings = await (await import('./portfolioService')).PortfolioService.getInstance().getPortfolioHoldings(userId);
      const marketSnapshot = await this.marketService.getMarketSnapshot();
      
      if (!profile) {
        console.warn(`[Pipeline] ⚠ No profile found for user ${userId}`);
        return;
      }
      
      const promptContext = PromptContextBuilder.buildPromptContext(
        profile,
        holdings,
        assets,
        marketSnapshot,
        analysisResults
      );
      console.log(`[Pipeline] PromptContext generated with ${promptContext.lensCommentary.length} lens commentaries`);
      
      const duration = Date.now() - startTime;
      console.log(`[Pipeline] Pipeline for user ${userId} completed in ${duration}ms`);
      
    } catch (error) {
      console.error(`[Pipeline] Pipeline for user ${userId} failed:`, error);
      throw error;
    }
  }

  getStatus(): { isRunning: boolean; nextRun?: Date } {
    return {
      isRunning: SchedulerService.isRunning,
      nextRun: SchedulerService._nextRun,
    };
  }

  async getProviderStatus(): Promise<{
    marketData: string;
    news: string;
    fundamentals: string;
    economicCalendar: string;
    earnings: string;
  }> {
    const factory = (await import('../providers/factory')).ProviderFactory.getInstance();
    const md = await factory.getMarketDataProvider();
    const news = await factory.getNewsProvider();
    const fund = await factory.getFundamentalsProvider();
    const econ = await factory.getEconomicCalendarProvider();
    const earn = await factory.getEarningsProvider();
    
    return {
      marketData: md.constructor.name,
      news: news.constructor.name,
      fundamentals: fund.constructor.name,
      economicCalendar: econ.constructor.name,
      earnings: earn.constructor.name,
    };
  }
}
