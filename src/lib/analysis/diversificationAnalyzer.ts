import { AnalysisResult, AnalysisType } from '@/types/intelligence';
import { UserProfile, PortfolioHolding, Asset } from '@/types/database';

/**
 * Diversification Analyzer
 * Analyzes portfolio diversification across sectors, regions, and asset types
 */
export class DiversificationAnalyzer {
  /**
   * Analyze portfolio diversification
   */
  static analyze(
    userProfile: UserProfile,
    holdings: PortfolioHolding[],
    assets: Asset[]
  ): AnalysisResult {
    const now = new Date();
    
    // Calculate diversification score (0-100, higher = more diversified)
    const diversificationScore = this.calculateDiversificationScore(holdings);
    
    // Determine risk level based on diversification
    const riskLevel = this.determineRiskLevel(diversificationScore);
    
    // Generate diversification summary
    const summary = this.generateDiversificationSummary(diversificationScore, holdings);
    
    // Calculate detailed diversification metrics
    const details = this.calculateDiversificationDetails(userProfile, holdings, assets);
    
    return {
      id: `div-${now.getTime()}`,
      userId: userProfile.user_id,
      analysisType: AnalysisType.DIVERSIFICATION,
      score: diversificationScore,
      riskLevel,
      summary,
      details,
      analyzedAt: now,
    };
  }
  
  /**
   * Calculate diversification score
   */
  private static calculateDiversificationScore(holdings: PortfolioHolding[]): number {
    if (holdings.length === 0) return 0;
    
    let score = 0;
    
    // Sector diversification (0-30 points)
    const sectorScore = this.calculateSectorDiversification(holdings);
    score += sectorScore * 0.3;
    
    // Geographic diversification (0-25 points)
    const geoScore = this.calculateGeographicDiversification(holdings);
    score += geoScore * 0.25;
    
    // Asset type diversification (0-20 points)
    const assetScore = this.calculateAssetTypeDiversification(holdings);
    score += assetScore * 0.2;
    
    // Position count diversification (0-15 points)
    const positionScore = this.calculatePositionDiversification(holdings);
    score += positionScore * 0.15;
    
    // Concentration penalty (0-10 points)
    const concentrationPenalty = this.calculateConcentrationPenalty(holdings);
    score -= concentrationPenalty * 0.1;
    
    return Math.max(0, Math.min(100, Math.round(score)));
  }
  
  /**
   * Calculate sector diversification
   */
  private static calculateSectorDiversification(holdings: PortfolioHolding[]): number {
    const sectors = new Set(holdings.map(h => h.sector || 'Other'));
    const sectorCount = sectors.size;
    
    // Ideal: 6-8 sectors
    if (sectorCount >= 6) return 100;
    if (sectorCount >= 4) return 75;
    if (sectorCount >= 2) return 50;
    return 25;
  }
  
  /**
   * Calculate geographic diversification
   */
  private static calculateGeographicDiversification(holdings: PortfolioHolding[]): number {
    const regions = new Set(holdings.map(h => h.region || 'US'));
    const regionCount = regions.size;
    
    // Ideal: 3-4 regions
    if (regionCount >= 3) return 100;
    if (regionCount >= 2) return 70;
    return 40;
  }
  
  /**
   * Calculate asset type diversification
   */
  private static calculateAssetTypeDiversification(holdings: PortfolioHolding[]): number {
    // For now, all holdings are equities
    // In production, this would consider bonds, cash, commodities, etc.
    return 50; // Base score for equity-only portfolio
  }
  
  /**
   * Calculate position diversification
   */
  private static calculatePositionDiversification(holdings: PortfolioHolding[]): number {
    const positionCount = holdings.length;
    
    // Ideal: 15-25 positions
    if (positionCount >= 15) return 100;
    if (positionCount >= 10) return 80;
    if (positionCount >= 5) return 60;
    if (positionCount >= 3) return 40;
    return 20;
  }
  
  /**
   * Calculate concentration penalty
   */
  private static calculateConcentrationPenalty(holdings: PortfolioHolding[]): number {
    const totalValue = holdings.reduce((sum, h) => sum + h.market_value, 0);
    if (totalValue === 0) return 0;
    
    // Check top holding concentration
    const topHolding = holdings.reduce((max, h) => 
      h.market_value > max.market_value ? h : max, holdings[0]);
    const topHoldingPct = (topHolding.market_value / totalValue) * 100;
    
    // Check top 3 holdings concentration
    const sortedHoldings = [...holdings].sort((a, b) => b.market_value - a.market_value);
    const top3Pct = sortedHoldings.slice(0, 3).reduce((sum, h) => 
      sum + (h.market_value / totalValue) * 100, 0);
    
    let penalty = 0;
    if (topHoldingPct > 20) penalty += 30;
    else if (topHoldingPct > 15) penalty += 20;
    else if (topHoldingPct > 10) penalty += 10;
    
    if (top3Pct > 50) penalty += 40;
    else if (top3Pct > 40) penalty += 30;
    else if (top3Pct > 30) penalty += 20;
    
    return Math.min(100, penalty);
  }
  
  /**
   * Determine risk level based on diversification
   */
  private static determineRiskLevel(score: number): 'LOW' | 'MEDIUM' | 'HIGH' {
    // Higher diversification score = lower risk
    if (score >= 70) return 'LOW';
    if (score >= 40) return 'MEDIUM';
    return 'HIGH';
  }
  
  /**
   * Generate diversification summary with actionable insights
   */
  private static generateDiversificationSummary(
    score: number,
    holdings: PortfolioHolding[]
  ): string {
    const positionCount = holdings.length;
    const sectors = new Set(holdings.map(h => h.sector || 'Other'));
    const regions = new Set(holdings.map(h => h.region || 'US'));
    
    if (score >= 70) {
      return `Portfolio is well-diversified across ${positionCount} positions, ${sectors.size} sectors, and ${regions.size} regions. Current diversification provides strong risk mitigation; maintain current allocation while monitoring for sector concentration drift.`;
    } else if (score >= 40) {
      const sectorAction = sectors.size < 4 ? 'add positions in 2-3 additional sectors' : 'reduce concentration in largest sector';
      return `Portfolio has moderate diversification (${score}/100) with ${positionCount} positions across ${sectors.size} sectors. ${sectorAction} and consider adding international exposure to reduce geographic concentration risk.`;
    } else {
      return `Portfolio shows poor diversification (${score}/100) with ${positionCount} positions concentrated in ${sectors.size} sectors. High concentration risk exists; immediately add positions across 3+ additional sectors and reduce top holding below 15% of portfolio value.`;
    }
  }
  
  /**
   * Calculate detailed diversification metrics
   */
  private static calculateDiversificationDetails(
    profile: UserProfile,
    holdings: PortfolioHolding[],
    assets: Asset[]
  ) {
    const totalValue = holdings.reduce((sum, h) => sum + h.market_value, 0);
    
    // Sector analysis
    const sectorAnalysis = this.analyzeSectors(holdings, totalValue);
    
    // Geographic analysis
    const geographicAnalysis = this.analyzeGeography(holdings, totalValue);
    
    // Concentration analysis
    const concentrationAnalysis = this.analyzeConcentration(holdings, totalValue);
    
    // Diversification recommendations
    const recommendations = this.generateDiversificationRecommendations(
      profile,
      holdings,
      sectorAnalysis,
      geographicAnalysis
    );
    
    return {
      sectorAnalysis,
      geographicAnalysis,
      concentrationAnalysis,
      recommendations,
      diversificationScore: this.calculateDiversificationScore(holdings),
      idealSectorCount: 6,
      idealRegionCount: 3,
      idealPositionCount: 15,
    };
  }
  
  /**
   * Analyze sector allocation
   */
  private static analyzeSectors(holdings: PortfolioHolding[], totalValue: number) {
    const sectorMap = new Map<string, { value: number; count: number }>();
    
    holdings.forEach(h => {
      const sector = h.sector || 'Other';
      const current = sectorMap.get(sector) || { value: 0, count: 0 };
      sectorMap.set(sector, {
        value: current.value + h.market_value,
        count: current.count + 1,
      });
    });
    
    return Array.from(sectorMap.entries()).map(([sector, data]) => ({
      sector,
      value: data.value,
      percentage: (data.value / totalValue) * 100,
      positionCount: data.count,
      concentration: data.value / totalValue > 0.2 ? 'high' : data.value / totalValue > 0.1 ? 'medium' : 'low',
    }));
  }
  
  /**
   * Analyze geographic allocation
   */
  private static analyzeGeography(holdings: PortfolioHolding[], totalValue: number) {
    const regionMap = new Map<string, { value: number; count: number }>();
    
    holdings.forEach(h => {
      const region = h.region || 'US';
      const current = regionMap.get(region) || { value: 0, count: 0 };
      regionMap.set(region, {
        value: current.value + h.market_value,
        count: current.count + 1,
      });
    });
    
    return Array.from(regionMap.entries()).map(([region, data]) => ({
      region,
      value: data.value,
      percentage: (data.value / totalValue) * 100,
      positionCount: data.count,
      concentration: data.value / totalValue > 0.5 ? 'high' : data.value / totalValue > 0.3 ? 'medium' : 'low',
    }));
  }
  
  /**
   * Analyze concentration
   */
  private static analyzeConcentration(holdings: PortfolioHolding[], totalValue: number) {
    const sortedHoldings = [...holdings].sort((a, b) => b.market_value - a.market_value);
    
    return {
      topHolding: {
        ticker: sortedHoldings[0]?.ticker || 'N/A',
        percentage: totalValue > 0 ? (sortedHoldings[0]?.market_value / totalValue) * 100 : 0,
      },
      top3Holdings: {
        tickers: sortedHoldings.slice(0, 3).map(h => h.ticker),
        percentage: totalValue > 0 
          ? sortedHoldings.slice(0, 3).reduce((sum, h) => sum + h.market_value, 0) / totalValue * 100 
          : 0,
      },
      top5Holdings: {
        tickers: sortedHoldings.slice(0, 5).map(h => h.ticker),
        percentage: totalValue > 0 
          ? sortedHoldings.slice(0, 5).reduce((sum, h) => sum + h.market_value, 0) / totalValue * 100 
          : 0,
      },
      herfindahlIndex: this.calculateHerfindahlIndex(holdings, totalValue),
    };
  }
  
  /**
   * Calculate Herfindahl-Hirschman Index
   */
  private static calculateHerfindahlIndex(holdings: PortfolioHolding[], totalValue: number): number {
    if (totalValue === 0) return 0;
    
    let hhi = 0;
    holdings.forEach(h => {
      const weight = h.market_value / totalValue;
      hhi += weight * weight;
    });
    
    return Math.round(hhi * 10000);
  }
  
  /**
   * Generate diversification recommendations
   */
  private static generateDiversificationRecommendations(
    profile: UserProfile,
    holdings: PortfolioHolding[],
    sectorAnalysis: any[],
    geographicAnalysis: any[]
  ) {
    const recommendations: string[] = [];
    
    // Sector recommendations
    const sectors = sectorAnalysis.map(s => s.sector);
    if (sectors.length < 4) {
      recommendations.push(`Consider adding positions in underrepresented sectors such as Healthcare, Consumer Staples, or Utilities to improve sector diversification.`);
    }
    
    // Geographic recommendations
    const regions = geographicAnalysis.map(g => g.region);
    if (regions.length < 2 || regions.every(r => r === 'US')) {
      recommendations.push(`Consider adding international exposure, particularly in developed markets (Europe, Japan) or emerging markets to improve geographic diversification.`);
    }
    
    // Position count recommendations
    if (holdings.length < 10) {
      recommendations.push(`Consider increasing position count to at least 10-15 holdings to reduce single-stock risk.`);
    }
    
    // Concentration recommendations
    const totalValue = holdings.reduce((sum, h) => sum + h.market_value, 0);
    const topHolding = holdings.reduce((max, h) => 
      h.market_value > max.market_value ? h : max, holdings[0]);
    const topHoldingPct = (topHolding.market_value / totalValue) * 100;
    
    if (topHoldingPct > 15) {
      recommendations.push(`Consider reducing concentration in ${topHolding.ticker} (${topHoldingPct.toFixed(1)}% of portfolio) to mitigate single-stock risk.`);
    }
    
    return recommendations;
  }
}
