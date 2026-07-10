import { UserProfile, PortfolioHolding, Asset } from '@/types/database';
import { PortfolioAnalysis } from '@/types/intelligence';
import { PortfolioAnalyzer } from '../analysis/portfolioAnalyzer';

/**
 * Portfolio Service
 * Handles portfolio data and analysis
 * Depends on injected services for data access.
 */
export class PortfolioService {
  private readonly dataProvider: any;

  constructor(dataProvider: any) {
    this.dataProvider = dataProvider;
  }

  private static instance: PortfolioService | null = null;

  static getInstance(dataProvider?: any): PortfolioService {
    if (!PortfolioService.instance) {
      PortfolioService.instance = new PortfolioService(dataProvider);
    }
    return PortfolioService.instance;
  }

  static reset(): void {
    PortfolioService.instance = null;
  }

  /**
    * Get user's portfolio holdings
    */
  async getPortfolioHoldings(userId: string): Promise<PortfolioHolding[]> {
    const repo = (await import('@/lib/db/repo')).default;
    return [];
  }

  /**
    * Add portfolio holding
    */
  async addHolding(holding: Omit<PortfolioHolding, 'id' | 'last_updated'>): Promise<PortfolioHolding> {
    const newHolding: PortfolioHolding = {
      ...holding,
      id: `holding-${Date.now()}`,
      last_updated: new Date().toISOString(),
    };
    return newHolding;
  }

  /**
    * Update portfolio holding
    */
  async updateHolding(id: string, updates: Partial<PortfolioHolding>): Promise<PortfolioHolding | null> {
    return null;
  }

  /**
    * Delete portfolio holding
    */
  async deleteHolding(id: string): Promise<boolean> {
    return true;
  }

  /**
    * Analyze portfolio
    */
  async analyzePortfolio(userId: string): Promise<PortfolioAnalysis> {
    const repo = (await import('@/lib/db/repo')).default;
    const profile = await repo.getProfile(userId);
    if (!profile) {
      throw new Error('User profile not found');
    }

    const holdings = await this.getPortfolioHoldings(userId);
    const assets = await repo.getAssets();

    return PortfolioAnalyzer.analyze(profile, holdings, assets);
  }

  /**
    * Get portfolio summary
    */
  async getPortfolioSummary(userId: string) {
    const analysis = await this.analyzePortfolio(userId);

    return {
      totalValue: analysis.totalValue,
      totalReturn: analysis.totalReturn,
      dailyChange: analysis.dailyChange,
      dailyChangePercent: analysis.dailyChangePercent,
      sectorAllocation: analysis.sectorAllocation,
      topHoldings: analysis.topHoldings,
      riskLevel: analysis.concentrationRisk,
    };
  }
}
