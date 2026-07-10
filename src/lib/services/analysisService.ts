import { AnalysisResult, AnalysisType } from '@/types/intelligence';
import { IMarketService, IAnalysisService } from './serviceInterfaces';
import { PortfolioAnalyzer } from '../analysis/portfolioAnalyzer';
import { RiskAnalyzer } from '../analysis/riskAnalyzer';
import { DiversificationAnalyzer } from '../analysis/diversificationAnalyzer';
import { MacroAnalyzer } from '../analysis/macroAnalyzer';
import { WatchlistAnalyzer } from '../analysis/watchlistAnalyzer';

export class AnalysisService implements IAnalysisService {
  private readonly marketService: IMarketService;

  constructor(marketService: IMarketService) {
    this.marketService = marketService;
  }

  private static instance: AnalysisService | null = null;

  static async getInstance(marketService?: IMarketService): Promise<AnalysisService> {
    if (!AnalysisService.instance) {
      const resolved = marketService ?? await (await import('./marketService')).MarketService.getInstance(
        await (await import('../providers/dataProviderService')).DataProviderService.getInstance()
      );
      AnalysisService.instance = new AnalysisService(resolved);
    }
    return AnalysisService.instance;
  }

  static reset(): void {
    AnalysisService.instance = null;
  }

  async runAllAnalysis(userId: string): Promise<{
    portfolio?: AnalysisResult;
    risk?: AnalysisResult;
    diversification?: AnalysisResult;
    macro?: AnalysisResult;
    watchlist?: AnalysisResult;
  }> {
    const repo = (await import('@/lib/db/repo')).default;
    const profile = await repo.getProfile(userId);
    if (!profile) {
      throw new Error('User profile not found');
    }

    const portfolioService = (await import('./portfolioService')).PortfolioService.getInstance();
    const holdings = await portfolioService.getPortfolioHoldings(userId);
    const assets = await repo.getAssets();
    const economicEvents = await this.marketService.getEconomicEvents();

    const results: any = {};

    try {
      const portfolioAnalysis = PortfolioAnalyzer.analyze(profile, holdings, assets);
      results.portfolio = {
        id: `analysis-portfolio-${Date.now()}`,
        userId,
        analysisType: AnalysisType.PORTFOLIO,
        score: 75,
        riskLevel: portfolioAnalysis.concentrationRisk === 'high' ? 'HIGH' : portfolioAnalysis.concentrationRisk === 'medium' ? 'MEDIUM' : 'LOW',
        summary: `Portfolio value: $${portfolioAnalysis.totalValue.toLocaleString()}, Daily change: ${portfolioAnalysis.dailyChangePercent.toFixed(2)}%`,
        details: portfolioAnalysis,
        analyzedAt: new Date(),
      };
    } catch (error) {
      console.error('Portfolio analysis failed:', error);
    }

    try {
      results.risk = RiskAnalyzer.analyze(profile, holdings, assets);
    } catch (error) {
      console.error('Risk analysis failed:', error);
    }

    try {
      results.diversification = DiversificationAnalyzer.analyze(profile, holdings, assets);
    } catch (error) {
      console.error('Diversification analysis failed:', error);
    }

    try {
      results.macro = MacroAnalyzer.analyze(profile, economicEvents);
    } catch (error) {
      console.error('Macro analysis failed:', error);
    }

    try {
      results.watchlist = WatchlistAnalyzer.analyze(profile, assets);
    } catch (error) {
      console.error('Watchlist analysis failed:', error);
    }

    return results;
  }

  async runAnalysis(userId: string, analysisType: AnalysisType): Promise<AnalysisResult> {
    const repo = (await import('@/lib/db/repo')).default;
    const profile = await repo.getProfile(userId);
    if (!profile) {
      throw new Error('User profile not found');
    }

    const portfolioService = (await import('./portfolioService')).PortfolioService.getInstance();
    const holdings = await portfolioService.getPortfolioHoldings(userId);
    const assets = await repo.getAssets();
    const economicEvents = await this.marketService.getEconomicEvents();

    switch (analysisType) {
      case AnalysisType.PORTFOLIO:
        const portfolioAnalysis = PortfolioAnalyzer.analyze(profile, holdings, assets);
        return {
          id: `analysis-portfolio-${Date.now()}`,
          userId,
          analysisType,
          score: 75,
          riskLevel: 'MEDIUM',
          summary: portfolioAnalysis.totalValue.toString(),
          details: portfolioAnalysis,
          analyzedAt: new Date(),
        };

      case AnalysisType.RISK:
        return RiskAnalyzer.analyze(profile, holdings, assets);

      case AnalysisType.DIVERSIFICATION:
        return DiversificationAnalyzer.analyze(profile, holdings, assets);

      case AnalysisType.MACRO:
        return MacroAnalyzer.analyze(profile, economicEvents);

      case AnalysisType.WATCHLIST:
        return WatchlistAnalyzer.analyze(profile, assets);

      default:
        throw new Error(`Unknown analysis type: ${analysisType}`);
    }
  }
}
