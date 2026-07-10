import { Recommendation } from '@/types/intelligence';
import { UserProfile, PortfolioHolding, Asset } from '@/types/database';
import { AnalysisResult } from '@/types/intelligence';

/**
 * Recommendation Engine
 * Generates structured investment recommendations based on analysis results
 */
export class RecommendationEngine {
  /**
   * Generate recommendations for a user
   */
  static generateRecommendations(
    userProfile: UserProfile,
    holdings: PortfolioHolding[],
    assets: Asset[],
    analysisResults: {
      portfolio?: AnalysisResult;
      risk?: AnalysisResult;
      diversification?: AnalysisResult;
      marketEvent?: AnalysisResult;
      macro?: AnalysisResult;
      watchlist?: AnalysisResult;
    }
  ): Recommendation[] {
    const recommendations: Recommendation[] = [];
    const briefId = `brief-${new Date().toISOString().split('T')[0]}`;
    
    // Generate portfolio-level recommendations
    const portfolioRecs = this.generatePortfolioRecommendations(
      userProfile,
      holdings,
      assets,
      analysisResults
    );
    recommendations.push(...portfolioRecs);
    
    // Generate asset-specific recommendations
    const assetRecs = this.generateAssetRecommendations(
      userProfile,
      holdings,
      assets,
      analysisResults
    );
    recommendations.push(...assetRecs);
    
    // Generate watchlist recommendations
    const watchlistRecs = this.generateWatchlistRecommendations(
      userProfile,
      assets,
      analysisResults
    );
    recommendations.push(...watchlistRecs);
    
    return recommendations;
  }
  
  /**
   * Generate portfolio-level recommendations
   */
  private static generatePortfolioRecommendations(
    profile: UserProfile,
    holdings: PortfolioHolding[],
    assets: Asset[],
    analysis: any
  ): Recommendation[] {
    const recommendations: Recommendation[] = [];
    const briefId = `brief-${new Date().toISOString().split('T')[0]}`;
    
    // Risk-based recommendation
    if (analysis.risk) {
      const riskLevel = analysis.risk.riskLevel;
      const riskScore = analysis.risk.score;
      
      if (riskLevel === 'HIGH' && profile.risk_tolerance === 'low') {
        recommendations.push({
          id: `rec-portfolio-risk-${Date.now()}`,
          userId: profile.user_id,
          briefId,
          assetId: 'PORTFOLIO',
          assetName: 'Portfolio',
          actionType: 'REBALANCE',
          confidence: 85,
          supportingEvidence: [
            {
              category: 'Risk Analysis',
              point: `Portfolio risk score of ${riskScore}/100 exceeds your low risk tolerance`,
              strength: 'strong',
            },
            {
              category: 'Risk Management',
              point: 'Consider reducing exposure to high-beta positions',
              strength: 'moderate',
            },
          ],
          keyRisks: [
            {
              risk: 'Continued high volatility may lead to significant drawdowns',
              probability: 'high',
              impact: 'high',
            },
          ],
          rationale: 'Current portfolio risk level is high relative to your risk tolerance. Rebalancing to reduce volatility is recommended.',
          createdAt: new Date(),
          updatedAt: new Date(),
        });
      }
    }
    
    // Diversification-based recommendation
    if (analysis.diversification) {
      const divScore = analysis.diversification.score;
      
      if (divScore < 50) {
        recommendations.push({
          id: `rec-portfolio-div-${Date.now()}`,
          userId: profile.user_id,
          briefId,
          assetId: 'PORTFOLIO',
          assetName: 'Portfolio',
          actionType: 'REBALANCE',
          confidence: 75,
          supportingEvidence: [
            {
              category: 'Diversification',
              point: `Diversification score of ${divScore}/100 indicates poor diversification`,
              strength: 'strong',
            },
          ],
          keyRisks: [
            {
              risk: 'Concentration risk increases vulnerability to sector-specific downturns',
              probability: 'medium',
              impact: 'high',
            },
          ],
          rationale: 'Portfolio lacks adequate diversification. Consider adding positions across different sectors and regions.',
          createdAt: new Date(),
          updatedAt: new Date(),
        });
      }
    }
    
    // Macro-based recommendation
    if (analysis.macro) {
      const macroScore = analysis.macro.score;
      const cycle = analysis.macro.details?.economicCycle;
      
      if (cycle === 'recession' || cycle === 'slowdown') {
        recommendations.push({
          id: `rec-portfolio-macro-${Date.now()}`,
          userId: profile.user_id,
          briefId,
          assetId: 'PORTFOLIO',
          assetName: 'Portfolio',
          actionType: profile.risk_tolerance === 'low' ? 'REBALANCE' : 'HOLD',
          confidence: 70,
          supportingEvidence: [
            {
              category: 'Macro Environment',
              point: `Economic cycle indicates ${cycle} conditions`,
              strength: 'moderate',
            },
          ],
          keyRisks: [
            {
              risk: 'Economic downturn may impact equity valuations',
              probability: 'high',
              impact: 'high',
            },
          ],
          rationale: `Current macroeconomic conditions suggest ${cycle}. Consider defensive positioning.`,
          createdAt: new Date(),
          updatedAt: new Date(),
        });
      }
    }
    
    return recommendations;
  }
  
  /**
   * Generate asset-specific recommendations
   */
  private static generateAssetRecommendations(
    profile: UserProfile,
    holdings: PortfolioHolding[],
    assets: Asset[],
    analysis: any
  ): Recommendation[] {
    const recommendations: Recommendation[] = [];
    const briefId = `brief-${new Date().toISOString().split('T')[0]}`;
    
    holdings.forEach(holding => {
      const asset = assets.find(a => a.ticker === holding.ticker);
      if (!asset) return;
      
      let actionType: 'BUY' | 'SELL' | 'HOLD' | 'WAIT' | 'REBALANCE' | 'AVOID' | 'WATCH' = 'HOLD';
      let confidence = 60;
      let rationale = '';
      const supportingEvidence: any[] = [];
      const keyRisks: any[] = [];
      
      // Analyze based on asset metrics
      if (asset.change > 5) {
        actionType = 'HOLD';
        confidence = 70;
        rationale = `${asset.ticker} has strong recent performance (${asset.change}%). Consider holding for continued upside.`;
        supportingEvidence.push({
          category: 'Performance',
          point: `Recent performance: +${asset.change}%`,
          strength: 'moderate',
        });
      } else if (asset.change < -5) {
        actionType = profile.risk_tolerance === 'high' ? 'BUY' : 'WAIT';
        confidence = 65;
        rationale = `${asset.ticker} has declined ${Math.abs(asset.change)}%. ${profile.risk_tolerance === 'high' ? 'May present buying opportunity for high-risk tolerance.' : 'Monitor for stabilization before adding position.'}`;
        supportingEvidence.push({
          category: 'Valuation',
          point: `Recent decline of ${Math.abs(asset.change)}% may indicate value opportunity`,
          strength: 'moderate',
        });
      }
      
      // Beta-based recommendation
      if (asset.beta) {
        if (asset.beta > 1.3 && profile.risk_tolerance === 'low') {
          actionType = 'SELL';
          confidence = 75;
          rationale = `${asset.ticker} has high beta (${asset.beta}), which may not align with your low risk tolerance.`;
          keyRisks.push({
            risk: 'High volatility may lead to significant drawdowns',
            probability: 'high',
            impact: 'high',
          });
        }
      }
      
      // PE-based recommendation
      if (asset.pe_ratio) {
        if (asset.pe_ratio > 35) {
          if (actionType === 'HOLD') {
            actionType = 'WAIT';
            confidence = 70;
            rationale += ` However, high P/E ratio (${asset.pe_ratio}) suggests overvaluation. Consider waiting for better entry point.`;
          }
          supportingEvidence.push({
            category: 'Valuation',
            point: `P/E ratio of ${asset.pe_ratio} suggests overvaluation`,
            strength: 'moderate',
          });
        } else if (asset.pe_ratio < 15) {
          if (actionType === 'HOLD' || actionType === 'WAIT') {
            actionType = 'BUY';
            confidence = 75;
            rationale = `${asset.ticker} appears undervalued with P/E ratio of ${asset.pe_ratio}. Consider adding to position.`;
          }
        }
      }
      
      // Add recommendation if action is not HOLD
      if (actionType !== 'HOLD') {
        recommendations.push({
          id: `rec-${holding.ticker}-${Date.now()}`,
          userId: profile.user_id,
          briefId,
          assetId: holding.ticker,
          assetName: asset.name,
          actionType,
          confidence,
          supportingEvidence,
          keyRisks,
          rationale,
          createdAt: new Date(),
          updatedAt: new Date(),
        });
      }
    });
    
    return recommendations;
  }
  
  /**
   * Generate watchlist recommendations
   */
  private static generateWatchlistRecommendations(
    profile: UserProfile,
    assets: Asset[],
    analysis: any
  ): Recommendation[] {
    const recommendations: Recommendation[] = [];
    const briefId = `brief-${new Date().toISOString().split('T')[0]}`;
    
    const watchlistTickers = profile.watchlist_tickers || [];
    const watchlistAssets = assets.filter(asset => 
      watchlistTickers.includes(asset.ticker)
    );
    
    if (analysis.watchlist) {
      const topOpportunities = analysis.watchlist.details?.topOpportunities || [];
      
      topOpportunities.forEach((opp: any) => {
        if (opp.score > 70) {
          recommendations.push({
            id: `rec-watchlist-${opp.ticker}-${Date.now()}`,
            userId: profile.user_id,
            briefId,
            assetId: opp.ticker,
            assetName: opp.name,
            actionType: 'BUY',
            confidence: Math.min(90, opp.score + 10),
            supportingEvidence: [
              {
                category: 'Opportunity Score',
                point: `High opportunity score of ${opp.score}/100`,
                strength: 'strong',
              },
              {
                category: 'Performance',
                point: `Recent performance: ${opp.change > 0 ? '+' : ''}${opp.change}%`,
                strength: 'moderate',
              },
            ],
            keyRisks: [
              {
                risk: opp.beta > 1.2 ? 'High beta asset may be volatile' : 'Market volatility may impact returns',
                probability: opp.beta > 1.2 ? 'medium' : 'low',
                impact: opp.beta > 1.2 ? 'medium' : 'low',
              },
            ],
            rationale: `${opp.ticker} presents a strong buying opportunity based on current valuation, performance, and risk profile. Consider initiating or adding to position.`,
            targetPrice: opp.pe ? opp.pe * 1.2 : undefined, // Simple target price estimate
            createdAt: new Date(),
            updatedAt: new Date(),
          });
        }
      });
    }
    
    return recommendations;
  }
  
  /**
   * Get primary recommendation for morning brief
   */
  static getPrimaryRecommendation(
    recommendations: Recommendation[],
    profile: UserProfile
  ): string {
    if (recommendations.length === 0) {
      return 'Hold current positions and monitor market conditions.';
    }
    
    // Prioritize BUY recommendations
    const buyRecs = recommendations.filter(r => r.actionType === 'BUY');
    if (buyRecs.length > 0) {
      const topBuy = buyRecs.sort((a, b) => b.confidence - a.confidence)[0];
      return `Consider ${topBuy.actionType} ${topBuy.assetId}: ${topBuy.rationale}`;
    }
    
    // Prioritize REBALANCE recommendations
    const rebalanceRecs = recommendations.filter(r => r.actionType === 'REBALANCE');
    if (rebalanceRecs.length > 0) {
      const topRebalance = rebalanceRecs.sort((a, b) => b.confidence - a.confidence)[0];
      return `${topRebalance.actionType} portfolio: ${topRebalance.rationale}`;
    }
    
    // Default to first recommendation
    const topRec = recommendations.sort((a, b) => b.confidence - a.confidence)[0];
    return `${topRec.actionType} ${topRec.assetId}: ${topRec.rationale}`;
  }
  
  /**
   * Calculate overall confidence level
   */
  static calculateOverallConfidence(
    recommendations: Recommendation[],
    analysisResults: any
  ): number {
    if (recommendations.length === 0) return 50;
    
    // Average confidence of recommendations
    const avgRecConfidence = recommendations.reduce((sum, r) => sum + r.confidence, 0) / recommendations.length;
    
    // Adjust based on analysis consistency
    let analysisConsistency = 0;
    if (analysisResults.risk && analysisResults.diversification) {
      const riskScore = analysisResults.risk.score;
      const divScore = analysisResults.diversification.score;
      
      // If risk and diversification are both good, increase confidence
      if (riskScore < 50 && divScore > 60) {
        analysisConsistency = 10;
      }
      // If risk is high but diversification is poor, decrease confidence
      if (riskScore > 70 && divScore < 40) {
        analysisConsistency = -10;
      }
    }
    
    return Math.max(0, Math.min(100, Math.round(avgRecConfidence + analysisConsistency)));
  }
}
