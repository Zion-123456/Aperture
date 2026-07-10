import { AnalysisResult, AnalysisType } from '@/types/intelligence';
import { UserProfile, PortfolioHolding, Asset } from '@/types/database';

/**
 * Risk Analyzer
 * Analyzes portfolio risk metrics and provides risk assessment
 */
export class RiskAnalyzer {
  /**
   * Analyze portfolio risk
   */
  static analyze(
    userProfile: UserProfile,
    holdings: PortfolioHolding[],
    assets: Asset[]
  ): AnalysisResult {
    const now = new Date();
    
    // Calculate overall risk score (0-100, higher = riskier)
    const riskScore = this.calculateRiskScore(userProfile, holdings, assets);
    
    // Determine risk level
    const riskLevel = this.determineRiskLevel(riskScore);
    
    // Generate risk summary
    const summary = this.generateRiskSummary(riskLevel, userProfile, holdings);
    
    // Calculate detailed risk metrics
    const details = this.calculateRiskDetails(userProfile, holdings, assets);
    
    return {
      id: `risk-${now.getTime()}`,
      userId: userProfile.user_id,
      analysisType: AnalysisType.RISK,
      score: riskScore,
      riskLevel,
      summary,
      details,
      analyzedAt: now,
    };
  }
  
  /**
   * Calculate overall risk score
   */
  private static calculateRiskScore(
    profile: UserProfile,
    holdings: PortfolioHolding[],
    assets: Asset[]
  ): number {
    let score = 50; // Base score
    
    // Adjust based on portfolio beta
    const portfolioBeta = this.calculatePortfolioBeta(holdings, assets);
    score += (portfolioBeta - 1) * 15;
    
    // Adjust based on concentration
    const concentrationScore = this.calculateConcentrationRisk(holdings);
    score += concentrationScore * 10;
    
    // Adjust based on volatility
    const volatilityScore = this.calculateVolatilityRisk(holdings, assets);
    score += volatilityScore * 10;
    
    // Adjust based on user's risk tolerance alignment
    const toleranceAlignment = this.calculateToleranceAlignment(profile, score);
    score += toleranceAlignment * 5;
    
    // Clamp between 0 and 100
    return Math.max(0, Math.min(100, Math.round(score)));
  }
  
  /**
   * Calculate portfolio beta
   */
  private static calculatePortfolioBeta(holdings: PortfolioHolding[], assets: Asset[]): number {
    const totalValue = holdings.reduce((sum, h) => sum + h.market_value, 0);
    if (totalValue === 0) return 1;
    
    let weightedBeta = 0;
    holdings.forEach(h => {
      const asset = assets.find(a => a.ticker === h.ticker);
      if (asset && asset.beta) {
        const weight = h.market_value / totalValue;
        weightedBeta += asset.beta * weight;
      }
    });
    
    return weightedBeta || 1;
  }
  
  /**
   * Calculate concentration risk
   */
  private static calculateConcentrationRisk(holdings: PortfolioHolding[]): number {
    const totalValue = holdings.reduce((sum, h) => sum + h.market_value, 0);
    if (totalValue === 0) return 0;
    
    // Calculate Herfindahl-Hirschman Index (HHI)
    let hhi = 0;
    holdings.forEach(h => {
      const weight = h.market_value / totalValue;
      hhi += weight * weight;
    });
    
    // Normalize HHI to 0-1 scale (max HHI for n holdings is 1)
    // Higher HHI = more concentration
    return hhi * 100;
  }
  
  /**
   * Calculate volatility risk
   */
  private static calculateVolatilityRisk(holdings: PortfolioHolding[], assets: Asset[]): number {
    let totalVolatility = 0;
    let count = 0;
    
    holdings.forEach(h => {
      const asset = assets.find(a => a.ticker === h.ticker);
      if (asset && asset.beta) {
        // Use beta as proxy for volatility
        totalVolatility += Math.abs(asset.beta - 1);
        count++;
      }
    });
    
    return count > 0 ? (totalVolatility / count) * 10 : 0;
  }
  
  /**
   * Calculate tolerance alignment
   */
  private static calculateToleranceAlignment(profile: UserProfile, currentScore: number): number {
    const tolerance = profile.risk_tolerance;
    
    if (tolerance === 'low') {
      // Low risk tolerance: penalize high scores
      return currentScore > 60 ? -10 : 5;
    } else if (tolerance === 'high') {
      // High risk tolerance: reward higher scores
      return currentScore < 40 ? -5 : 5;
    }
    
    // Medium tolerance: neutral
    return 0;
  }
  
  /**
   * Determine risk level
   */
  private static determineRiskLevel(score: number): 'LOW' | 'MEDIUM' | 'HIGH' {
    if (score < 40) return 'LOW';
    if (score < 70) return 'MEDIUM';
    return 'HIGH';
  }
  
  /**
   * Generate risk summary with actionable insights
   */
  private static generateRiskSummary(
    riskLevel: 'LOW' | 'MEDIUM' | 'HIGH',
    profile: UserProfile,
    holdings: PortfolioHolding[]
  ): string {
    const tolerance = profile.risk_tolerance;
    const holdingCount = holdings.length;
    
    if (riskLevel === 'LOW') {
      return `Portfolio risk is ${riskLevel.toLowerCase()} and well within your ${tolerance} risk tolerance. Current defensive positioning provides stability; consider maintaining diversification while monitoring for opportunities to increase returns within risk parameters.`;
    } else if (riskLevel === 'MEDIUM') {
      return `Portfolio risk is ${riskLevel.toLowerCase()} and aligns with your ${tolerance} risk tolerance. Monitor concentration in top positions; consider rebalancing if single position exceeds 15% of portfolio value to reduce concentration risk.`;
    } else {
      const action = tolerance === 'low' ? 'immediately reduce exposure to high-beta positions and increase cash allocation' : 'consider reducing high-beta exposure and improving diversification across sectors';
      return `Portfolio risk is ${riskLevel.toLowerCase()} and exceeds your ${tolerance} risk tolerance. ${action}. Review top 3 holdings which may represent excessive concentration risk.`;
    }
  }
  
  /**
   * Calculate detailed risk metrics
   */
  private static calculateRiskDetails(
    profile: UserProfile,
    holdings: PortfolioHolding[],
    assets: Asset[]
  ) {
    const portfolioBeta = this.calculatePortfolioBeta(holdings, assets);
    const concentrationRisk = this.calculateConcentrationRisk(holdings);
    const volatilityRisk = this.calculateVolatilityRisk(holdings, assets);
    
    // Identify high-risk holdings
    const highRiskHoldings = holdings
      .filter(h => {
        const asset = assets.find(a => a.ticker === h.ticker);
        return asset && asset.beta && asset.beta > 1.3;
      })
      .map(h => ({
        ticker: h.ticker,
        beta: assets.find(a => a.ticker === h.ticker)?.beta || 1,
        value: h.market_value,
      }));
    
    // Sector risk assessment
    const sectorRisk = this.assessSectorRisk(holdings);
    
    // Geographic risk
    const geographicRisk = this.assessGeographicRisk(holdings);
    
    return {
      portfolioBeta: Math.round(portfolioBeta * 100) / 100,
      concentrationRisk: Math.round(concentrationRisk),
      volatilityRisk: Math.round(volatilityRisk),
      highRiskHoldings,
      sectorRisk,
      geographicRisk,
      riskTolerance: profile.risk_tolerance,
      toleranceAlignment: this.getToleranceAlignment(profile, portfolioBeta),
    };
  }
  
  /**
   * Assess sector risk
   */
  private static assessSectorRisk(holdings: PortfolioHolding[]) {
    const sectorMap = new Map<string, number>();
    const totalValue = holdings.reduce((sum, h) => sum + h.market_value, 0);
    
    holdings.forEach(h => {
      const sector = h.sector || 'Other';
      sectorMap.set(sector, (sectorMap.get(sector) || 0) + h.market_value);
    });
    
    const sectorAllocation = Array.from(sectorMap.entries()).map(([sector, value]) => ({
      sector,
      percentage: (value / totalValue) * 100,
      risk: this.getSectorRiskLevel(sector),
    }));
    
    return sectorAllocation;
  }
  
  /**
   * Get sector risk level
   */
  private static getSectorRiskLevel(sector: string): 'low' | 'medium' | 'high' {
    const highRiskSectors = ['Technology', 'Biotechnology', 'Cryptocurrency'];
    const lowRiskSectors = ['Utilities', 'Consumer Staples', 'Healthcare'];
    
    if (highRiskSectors.includes(sector)) return 'high';
    if (lowRiskSectors.includes(sector)) return 'low';
    return 'medium';
  }
  
  /**
   * Assess geographic risk
   */
  private static assessGeographicRisk(holdings: PortfolioHolding[]) {
    const regionMap = new Map<string, number>();
    const totalValue = holdings.reduce((sum, h) => sum + h.market_value, 0);
    
    holdings.forEach(h => {
      const region = h.region || 'US';
      regionMap.set(region, (regionMap.get(region) || 0) + h.market_value);
    });
    
    const regionAllocation = Array.from(regionMap.entries()).map(([region, value]) => ({
      region,
      percentage: (value / totalValue) * 100,
      risk: this.getRegionRiskLevel(region),
    }));
    
    return regionAllocation;
  }
  
  /**
   * Get region risk level
   */
  private static getRegionRiskLevel(region: string): 'low' | 'medium' | 'high' {
    const highRiskRegions = ['Emerging Markets', 'Frontier Markets'];
    const lowRiskRegions = ['US', 'Developed Europe', 'Japan'];
    
    if (highRiskRegions.includes(region)) return 'high';
    if (lowRiskRegions.includes(region)) return 'low';
    return 'medium';
  }
  
  /**
   * Get tolerance alignment
   */
  private static getToleranceAlignment(profile: UserProfile, beta: number): string {
    const tolerance = profile.risk_tolerance;
    
    if (tolerance === 'low' && beta > 1.1) {
      return 'Portfolio beta exceeds low risk tolerance';
    } else if (tolerance === 'high' && beta < 0.9) {
      return 'Portfolio beta below high risk tolerance';
    }
    
    return 'Portfolio beta aligned with risk tolerance';
  }
}
