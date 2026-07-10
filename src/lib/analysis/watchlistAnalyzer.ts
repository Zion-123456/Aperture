import { AnalysisResult, AnalysisType } from '@/types/intelligence';
import { UserProfile, Asset } from '@/types/database';

/**
 * Watchlist Analyzer
 * Analyzes watchlist assets and provides insights
 */
export class WatchlistAnalyzer {
  /**
   * Analyze watchlist
   */
  static analyze(
    userProfile: UserProfile,
    assets: Asset[]
  ): AnalysisResult {
    const now = new Date();
    
    const watchlistTickers = userProfile.watchlist_tickers || [];
    const watchlistAssets = assets.filter(asset => 
      watchlistTickers.includes(asset.ticker)
    );
    
    // Calculate watchlist score (0-100, higher = better watchlist quality)
    const watchlistScore = this.calculateWatchlistScore(userProfile, watchlistAssets);
    
    // Determine risk level
    const riskLevel = this.determineRiskLevel(watchlistScore);
    
    // Generate watchlist summary
    const summary = this.generateWatchlistSummary(watchlistScore, watchlistAssets, userProfile);
    
    // Calculate detailed watchlist analysis
    const details = this.calculateWatchlistDetails(userProfile, watchlistAssets);
    
    return {
      id: `watchlist-${now.getTime()}`,
      userId: userProfile.user_id,
      analysisType: AnalysisType.WATCHLIST,
      score: watchlistScore,
      riskLevel,
      summary,
      details,
      analyzedAt: now,
    };
  }
  
  /**
   * Calculate watchlist score
   */
  private static calculateWatchlistScore(profile: UserProfile, assets: Asset[]): number {
    if (assets.length === 0) return 0;
    
    let score = 0;
    
    // Diversity score (0-25 points)
    const diversityScore = this.calculateDiversityScore(assets);
    score += diversityScore * 0.25;
    
    // Quality score (0-25 points)
    const qualityScore = this.calculateQualityScore(assets);
    score += qualityScore * 0.25;
    
    // Alignment score (0-25 points)
    const alignmentScore = this.calculateAlignmentScore(profile, assets);
    score += alignmentScore * 0.25;
    
    // Opportunity score (0-25 points)
    const opportunityScore = this.calculateOpportunityScore(assets);
    score += opportunityScore * 0.25;
    
    return Math.round(score);
  }
  
  /**
   * Calculate diversity score
   */
  private static calculateDiversityScore(assets: Asset[]): number {
    const sectors = new Set(assets.map(a => a.sector));
    const sectorCount = sectors.size;
    
    // Ideal: 4-6 sectors
    if (sectorCount >= 4) return 100;
    if (sectorCount >= 3) return 75;
    if (sectorCount >= 2) return 50;
    return 25;
  }
  
  /**
   * Calculate quality score
   */
  private static calculateQualityScore(assets: Asset[]): number {
    let totalScore = 0;
    let count = 0;
    
    assets.forEach(asset => {
      let assetScore = 50;
      
      // PE ratio assessment
      if (asset.pe_ratio) {
        if (asset.pe_ratio >= 15 && asset.pe_ratio <= 25) {
          assetScore += 20; // Reasonable valuation
        } else if (asset.pe_ratio > 25) {
          assetScore -= 10; // Overvalued
        } else if (asset.pe_ratio < 10) {
          assetScore += 10; // Undervalued
        }
      }
      
      // Beta assessment
      if (asset.beta) {
        if (asset.beta >= 0.8 && asset.beta <= 1.2) {
          assetScore += 15; // Market-like risk
        } else if (asset.beta > 1.5) {
          assetScore -= 15; // High volatility
        }
      }
      
      // Dividend yield assessment
      if (asset.dividend_yield) {
        if (asset.dividend_yield >= 2 && asset.dividend_yield <= 4) {
          assetScore += 15; // Good dividend
        }
      }
      
      totalScore += Math.max(0, Math.min(100, assetScore));
      count++;
    });
    
    return count > 0 ? totalScore / count : 0;
  }
  
  /**
   * Calculate alignment score with user preferences
   */
  private static calculateAlignmentScore(profile: UserProfile, assets: Asset[]): number {
    const preferredSectors = profile.preferred_assets || [];
    const preferredMarkets = profile.preferred_markets || [];
    
    if (preferredSectors.length === 0 && preferredMarkets.length === 0) {
      return 50; // Neutral if no preferences
    }
    
    let alignedCount = 0;
    assets.forEach(asset => {
      if (preferredSectors.includes(asset.sector)) {
        alignedCount++;
      }
    });
    
    const alignmentRatio = assets.length > 0 ? alignedCount / assets.length : 0;
    return alignmentRatio * 100;
  }
  
  /**
   * Calculate opportunity score
   */
  private static calculateOpportunityScore(assets: Asset[]): number {
    let totalScore = 0;
    let count = 0;
    
    assets.forEach(asset => {
      let assetScore = 50;
      
      // Recent performance
      if (asset.change > 0) {
        assetScore += asset.change * 2; // Positive momentum
      } else {
        assetScore += asset.change; // Negative momentum penalized
      }
      
      // Valuation opportunity
      if (asset.pe_ratio && asset.pe_ratio < 15) {
        assetScore += 20; // Value opportunity
      }
      
      totalScore += Math.max(0, Math.min(100, assetScore));
      count++;
    });
    
    return count > 0 ? totalScore / count : 0;
  }
  
  /**
   * Determine risk level
   */
  private static determineRiskLevel(score: number): 'LOW' | 'MEDIUM' | 'HIGH' {
    if (score >= 70) return 'LOW';
    if (score >= 40) return 'MEDIUM';
    return 'HIGH';
  }
  
  /**
   * Generate watchlist summary with actionable insights
   */
  private static generateWatchlistSummary(
    score: number,
    assets: Asset[],
    profile: UserProfile
  ): string {
    const assetCount = assets.length;
    const sectors = new Set(assets.map(a => a.sector));
    
    if (assetCount === 0) {
      return 'Watchlist is empty. Add 5-10 quality assets across different sectors to begin tracking investment opportunities.';
    }
    
    if (score >= 70) {
      return `Watchlist quality is strong (${score}/100) with ${assetCount} assets across ${sectors.size} sectors. Current watchlist provides good opportunity coverage; monitor top performers for entry points and review underperformers for potential removal.`;
    } else if (score >= 40) {
      const sectorAction = sectors.size < 4 ? 'add assets from 2-3 additional sectors' : 'review alignment with preferred sectors';
      return `Watchlist quality is moderate (${score}/100) with ${assetCount} assets. ${sectorAction} and remove underperforming assets that no longer meet investment criteria.`;
    } else {
      return `Watchlist quality needs improvement (${score}/100) with ${assetCount} assets concentrated in ${sectors.size} sectors. Rebuild watchlist with 8-12 quality assets across 5+ sectors aligned with your ${profile.risk_tolerance} risk tolerance.`;
    }
  }
  
  /**
   * Calculate detailed watchlist analysis
   */
  private static calculateWatchlistDetails(profile: UserProfile, assets: Asset[]) {
    // Sector breakdown
    const sectorBreakdown = this.analyzeSectors(assets);
    
    // Performance analysis
    const performanceAnalysis = this.analyzePerformance(assets);
    
    // Valuation analysis
    const valuationAnalysis = this.analyzeValuation(assets);
    
    // Recommendations
    const recommendations = this.generateWatchlistRecommendations(profile, assets);
    
    // Top opportunities
    const topOpportunities = this.identifyTopOpportunities(assets);
    
    return {
      totalAssets: assets.length,
      sectorBreakdown,
      performanceAnalysis,
      valuationAnalysis,
      recommendations,
      topOpportunities,
      averageChange: assets.length > 0 
        ? assets.reduce((sum, a) => sum + a.change, 0) / assets.length 
        : 0,
      highPerformers: assets.filter(a => a.change > 2).map(a => a.ticker),
      underperformers: assets.filter(a => a.change < -2).map(a => a.ticker),
    };
  }
  
  /**
   * Analyze sectors in watchlist
   */
  private static analyzeSectors(assets: Asset[]) {
    const sectorMap = new Map<string, { count: number; assets: Asset[] }>();
    
    assets.forEach(asset => {
      const sector = asset.sector || 'Other';
      const current = sectorMap.get(sector) || { count: 0, assets: [] };
      sectorMap.set(sector, {
        count: current.count + 1,
        assets: [...current.assets, asset],
      });
    });
    
    return Array.from(sectorMap.entries()).map(([sector, data]) => ({
      sector,
      count: data.count,
      tickers: data.assets.map(a => a.ticker),
      averageChange: data.assets.reduce((sum, a) => sum + a.change, 0) / data.assets.length,
    }));
  }
  
  /**
   * Analyze performance
   */
  private static analyzePerformance(assets: Asset[]) {
    const performers = assets.sort((a, b) => b.change - a.change);
    
    return {
      best: performers.slice(0, 3).map(a => ({
        ticker: a.ticker,
        name: a.name,
        change: a.change,
      })),
      worst: performers.slice(-3).reverse().map(a => ({
        ticker: a.ticker,
        name: a.name,
        change: a.change,
      })),
      average: assets.length > 0 
        ? assets.reduce((sum, a) => sum + a.change, 0) / assets.length 
        : 0,
    };
  }
  
  /**
   * Analyze valuation
   */
  private static analyzeValuation(assets: Asset[]) {
    const valuedAssets = assets.filter(a => a.pe_ratio !== undefined);
    
    if (valuedAssets.length === 0) {
      return {
        averagePE: null,
        undervalued: [],
        overvalued: [],
      };
    }
    
    const averagePE = valuedAssets.reduce((sum, a) => sum + (a.pe_ratio || 0), 0) / valuedAssets.length;
    
    return {
      averagePE: Math.round(averagePE * 100) / 100,
      undervalued: valuedAssets
        .filter(a => a.pe_ratio && a.pe_ratio < 15)
        .map(a => ({ ticker: a.ticker, pe: a.pe_ratio })),
      overvalued: valuedAssets
        .filter(a => a.pe_ratio && a.pe_ratio > 30)
        .map(a => ({ ticker: a.ticker, pe: a.pe_ratio })),
    };
  }
  
  /**
   * Generate watchlist recommendations
   */
  private static generateWatchlistRecommendations(profile: UserProfile, assets: Asset[]) {
    const recommendations: string[] = [];
    const sectors = new Set(assets.map(a => a.sector));
    const preferredSectors = profile.preferred_assets || [];
    
    if (assets.length === 0) {
      recommendations.push('Start building your watchlist by adding assets from sectors you\'re interested in tracking.');
      return recommendations;
    }
    
    // Sector diversity
    if (sectors.size < 3) {
      recommendations.push('Consider adding assets from additional sectors to improve watchlist diversification.');
    }
    
    // Alignment with preferences
    const alignedAssets = assets.filter(a => preferredSectors.includes(a.sector));
    if (preferredSectors.length > 0 && alignedAssets.length / assets.length < 0.5) {
      recommendations.push('Consider adding more assets from your preferred sectors to improve alignment with your investment strategy.');
    }
    
    // Performance monitoring
    const underperformers = assets.filter(a => a.change < -5);
    if (underperformers.length > 0) {
      recommendations.push(`Review ${underperformers.length} underperforming assets: ${underperformers.map(a => a.ticker).join(', ')}. Consider if they still meet your investment criteria.`);
    }
    
    // Valuation opportunities
    const undervalued = assets.filter(a => a.pe_ratio && a.pe_ratio < 15);
    if (undervalued.length > 0) {
      recommendations.push(`${undervalued.length} assets appear undervalued based on P/E ratios: ${undervalued.map(a => a.ticker).join(', ')}. These may present buying opportunities.`);
    }
    
    // Risk tolerance alignment
    const highBetaAssets = assets.filter(a => a.beta && a.beta > 1.3);
    if (profile.risk_tolerance === 'low' && highBetaAssets.length > 0) {
      recommendations.push(`Consider reducing exposure to high-volatility assets given your low risk tolerance: ${highBetaAssets.map(a => a.ticker).join(', ')}.`);
    }
    
    return recommendations;
  }
  
  /**
   * Identify top opportunities
   */
  private static identifyTopOpportunities(assets: Asset[]) {
    return assets
      .map(asset => {
        let opportunityScore = 50;
        
        // Positive momentum
        if (asset.change > 0) {
          opportunityScore += asset.change * 3;
        }
        
        // Value opportunity
        if (asset.pe_ratio && asset.pe_ratio < 15) {
          opportunityScore += 25;
        }
        
        // Reasonable risk
        if (asset.beta && asset.beta >= 0.8 && asset.beta <= 1.2) {
          opportunityScore += 15;
        }
        
        return {
          ticker: asset.ticker,
          name: asset.name,
          sector: asset.sector,
          score: Math.round(opportunityScore),
          change: asset.change,
          pe: asset.pe_ratio,
          beta: asset.beta,
        };
      })
      .sort((a, b) => b.score - a.score)
      .slice(0, 5);
  }
}
