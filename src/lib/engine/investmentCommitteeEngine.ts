import { CommitteeVote, CommitteeMember, ActionType, CommitteeRecommendation, ConfidenceBreakdown, Recommendation } from '@/types/intelligence';
import { UserProfile, PortfolioHolding, Asset } from '@/types/database';
import { AnalysisResult } from '@/types/intelligence';

/**
 * Investment Committee Engine
 * Generates recommendations from multiple investment perspectives and reconciles them
 */
export class InvestmentCommitteeEngine {
  /**
   * Generate committee recommendations for a user
   */
  static generateCommitteeRecommendations(
    userProfile: UserProfile,
    holdings: PortfolioHolding[],
    assets: Asset[],
    analysisResults: any
  ): CommitteeRecommendation[] {
    const briefId = `brief-${new Date().toISOString().split('T')[0]}`;
    const committeeRecommendations: CommitteeRecommendation[] = [];
    
    // Get all assets to analyze (portfolio holdings + watchlist)
    const watchlistTickers = userProfile.watchlist_tickers || [];
    const portfolioTickers = holdings.map(h => h.ticker);
    const allTickers = Array.from(new Set([...portfolioTickers, ...watchlistTickers]));
    
    // Generate committee votes for each asset
    for (const ticker of allTickers) {
      const asset = assets.find(a => a.ticker === ticker);
      if (!asset) continue;
      
      const holding = holdings.find(h => h.ticker === ticker);
      
      // Get votes from each committee member
      const votes: CommitteeVote[] = [
        this.getValueInvestorVote(userProfile, asset, holding, analysisResults),
        this.getGrowthInvestorVote(userProfile, asset, holding, analysisResults),
        this.getMomentumTraderVote(userProfile, asset, holding, analysisResults),
        this.getDefensiveInvestorVote(userProfile, asset, holding, analysisResults),
        this.getMacroEconomistVote(userProfile, asset, holding, analysisResults),
      ];
      
      // Reconcile votes into final recommendation
      const finalRecommendation = this.reconcileVotes(votes, userProfile, asset, briefId);
      
      // Calculate confidence breakdown
      const confidenceBreakdown = this.calculateConfidenceBreakdown(analysisResults, votes);
      
      // Extract supporting evidence and counter arguments
      const supportingEvidence = this.extractSupportingEvidence(votes);
      const counterArguments = this.extractCounterArguments(votes);
      
      // Determine consensus level
      const consensusLevel = this.determineConsensusLevel(votes);
      
      committeeRecommendations.push({
        committeeVotes: votes,
        finalRecommendation,
        supportingEvidence,
        counterArguments,
        confidenceBreakdown,
        consensusLevel,
      });
    }
    
    return committeeRecommendations;
  }
  
  /**
   * Value Investor perspective
   */
  private static getValueInvestorVote(
    profile: UserProfile,
    asset: Asset,
    holding: PortfolioHolding | undefined,
    analysis: any
  ): CommitteeVote {
    let actionType: ActionType = 'HOLD';
    let confidence = 60;
    const reasoning: string[] = [];
    const supportingEvidence: string[] = [];
    const keyRisks: string[] = [];
    
    // P/E analysis
    if (asset.pe_ratio) {
      if (asset.pe_ratio < 15) {
        actionType = 'BUY';
        confidence = 85;
        reasoning.push(`P/E ratio of ${asset.pe_ratio} indicates undervaluation`);
        supportingEvidence.push('Attractive valuation metrics');
      } else if (asset.pe_ratio > 35) {
        actionType = 'SELL';
        confidence = 70;
        reasoning.push(`P/E ratio of ${asset.pe_ratio} suggests overvaluation`);
        keyRisks.push('Valuation risk');
      }
    }
    
    // Dividend analysis
    if (asset.dividend_yield && asset.dividend_yield > 2.5) {
      if (actionType === 'HOLD') {
        actionType = 'BUY';
        confidence = 75;
      }
      reasoning.push(`Dividend yield of ${asset.dividend_yield}% provides income`);
      supportingEvidence.push('Attractive dividend yield');
    }
    
    // Beta analysis (value investors prefer lower beta)
    if (asset.beta) {
      if (asset.beta > 1.5) {
        if (actionType === 'BUY') {
          actionType = 'WAIT';
          confidence -= 15;
        }
        keyRisks.push('High volatility');
      } else if (asset.beta < 0.8) {
        supportingEvidence.push('Low volatility aligns with value approach');
      }
    }
    
    return {
      member: 'VALUE_INVESTOR',
      assetId: asset.ticker,
      assetName: asset.name,
      actionType,
      confidence: Math.max(0, Math.min(100, confidence)),
      reasoning: reasoning.join('. ') || 'Valuation appears fair',
      supportingEvidence,
      keyRisks,
      targetPrice: asset.pe_ratio ? asset.pe_ratio * 15 : undefined,
      timeHorizon: '12-24 months',
    };
  }
  
  /**
   * Growth Investor perspective
   */
  private static getGrowthInvestorVote(
    profile: UserProfile,
    asset: Asset,
    holding: PortfolioHolding | undefined,
    analysis: any
  ): CommitteeVote {
    let actionType: ActionType = 'HOLD';
    let confidence = 60;
    const reasoning: string[] = [];
    const supportingEvidence: string[] = [];
    const keyRisks: string[] = [];
    
    // Recent performance
    if (asset.change > 10) {
      actionType = 'BUY';
      confidence = 80;
      reasoning.push(`Strong recent performance of ${asset.change}%`);
      supportingEvidence.push('Positive momentum');
    } else if (asset.change < -10) {
      actionType = 'WAIT';
      confidence = 65;
      reasoning.push(`Recent decline of ${Math.abs(asset.change)}% requires monitoring`);
      keyRisks.push('Momentum reversal risk');
    }
    
    // Sector analysis
    if (asset.sector === 'Technology' || asset.sector === 'Healthcare') {
      if (actionType === 'HOLD') {
        actionType = 'BUY';
        confidence = 70;
      }
      reasoning.push(`${asset.sector} sector offers growth potential`);
      supportingEvidence.push('Growth sector exposure');
    }
    
    // Beta analysis (growth investors accept higher beta)
    if (asset.beta && asset.beta > 1.2) {
      supportingEvidence.push('Higher beta indicates growth potential');
    }
    
    // P/E analysis (growth investors accept higher P/E)
    if (asset.pe_ratio && asset.pe_ratio > 30) {
      supportingEvidence.push('High P/E reflects growth expectations');
    }
    
    return {
      member: 'GROWTH_INVESTOR',
      assetId: asset.ticker,
      assetName: asset.name,
      actionType,
      confidence: Math.max(0, Math.min(100, confidence)),
      reasoning: reasoning.join('. ') || 'Growth profile is neutral',
      supportingEvidence,
      keyRisks,
      targetPrice: asset.pe_ratio ? asset.pe_ratio * 1.3 : undefined,
      timeHorizon: '6-12 months',
    };
  }
  
  /**
   * Momentum Trader perspective
   */
  private static getMomentumTraderVote(
    profile: UserProfile,
    asset: Asset,
    holding: PortfolioHolding | undefined,
    analysis: any
  ): CommitteeVote {
    let actionType: ActionType = 'HOLD';
    let confidence = 60;
    const reasoning: string[] = [];
    const supportingEvidence: string[] = [];
    const keyRisks: string[] = [];
    
    // Recent performance (primary factor)
    if (asset.change > 15) {
      actionType = 'BUY';
      confidence = 90;
      reasoning.push(`Strong upward momentum with ${asset.change}% gain`);
      supportingEvidence.push('Strong positive momentum');
    } else if (asset.change > 5) {
      actionType = 'BUY';
      confidence = 75;
      reasoning.push(`Positive momentum of ${asset.change}%`);
      supportingEvidence.push('Positive momentum');
    } else if (asset.change < -10) {
      actionType = 'SELL';
      confidence = 80;
      reasoning.push(`Negative momentum with ${Math.abs(asset.change)}% decline`);
      keyRisks.push('Continued downward momentum');
    } else if (asset.change < -5) {
      actionType = 'WAIT';
      confidence = 70;
      reasoning.push(`Weakening momentum with ${Math.abs(asset.change)}% decline`);
      keyRisks.push('Momentum weakening');
    }
    
    // Volume analysis
    if (asset.volume && asset.volume > 50000000) {
      supportingEvidence.push('High volume confirms momentum');
    }
    
    // Beta analysis (momentum traders prefer high beta)
    if (asset.beta && asset.beta > 1.3) {
      supportingEvidence.push('High beta amplifies momentum returns');
    }
    
    return {
      member: 'MOMENTUM_TRADER',
      assetId: asset.ticker,
      assetName: asset.name,
      actionType,
      confidence: Math.max(0, Math.min(100, confidence)),
      reasoning: reasoning.join('. ') || 'Momentum is neutral',
      supportingEvidence,
      keyRisks,
      timeHorizon: '1-3 months',
    };
  }
  
  /**
   * Defensive Investor perspective
   */
  private static getDefensiveInvestorVote(
    profile: UserProfile,
    asset: Asset,
    holding: PortfolioHolding | undefined,
    analysis: any
  ): CommitteeVote {
    let actionType: ActionType = 'HOLD';
    let confidence = 60;
    const reasoning: string[] = [];
    const supportingEvidence: string[] = [];
    const keyRisks: string[] = [];
    
    // Risk tolerance alignment
    if (profile.risk_tolerance === 'low') {
      // Low beta preferred
      if (asset.beta && asset.beta < 0.8) {
        actionType = 'BUY';
        confidence = 75;
        reasoning.push(`Low beta of ${asset.beta} aligns with defensive strategy`);
        supportingEvidence.push('Low volatility');
      } else if (asset.beta && asset.beta > 1.2) {
        actionType = 'AVOID';
        confidence = 70;
        reasoning.push(`High beta of ${asset.beta} exceeds risk tolerance`);
        keyRisks.push('Excessive volatility');
      }
      
      // Dividend preferred
      if (asset.dividend_yield && asset.dividend_yield > 2) {
        if (actionType === 'HOLD') {
          actionType = 'BUY';
          confidence = 70;
        }
        reasoning.push(`Dividend yield of ${asset.dividend_yield}% provides income`);
        supportingEvidence.push('Income generation');
      }
    } else {
      // Medium risk tolerance
      if (asset.beta && asset.beta > 1.5) {
        actionType = 'WAIT';
        confidence = 65;
        reasoning.push(`High beta of ${asset.beta} requires caution`);
        keyRisks.push('Elevated volatility');
      }
    }
    
    // Sector analysis (defensive sectors preferred)
    const defensiveSectors = ['Healthcare', 'Utilities', 'Consumer Staples', 'Financials'];
    if (defensiveSectors.includes(asset.sector)) {
      if (actionType === 'HOLD') {
        actionType = 'BUY';
        confidence = 70;
      }
      reasoning.push(`${asset.sector} is a defensive sector`);
      supportingEvidence.push('Defensive sector allocation');
    }
    
    return {
      member: 'DEFENSIVE_INVESTOR',
      assetId: asset.ticker,
      assetName: asset.name,
      actionType,
      confidence: Math.max(0, Math.min(100, confidence)),
      reasoning: reasoning.join('. ') || 'Risk profile is neutral',
      supportingEvidence,
      keyRisks,
      timeHorizon: '12-24 months',
    };
  }
  
  /**
   * Macro Economist perspective
   */
  private static getMacroEconomistVote(
    profile: UserProfile,
    asset: Asset,
    holding: PortfolioHolding | undefined,
    analysis: any
  ): CommitteeVote {
    let actionType: ActionType = 'HOLD';
    let confidence = 60;
    const reasoning: string[] = [];
    const supportingEvidence: string[] = [];
    const keyRisks: string[] = [];
    
    // Economic cycle analysis
    const economicCycle = analysis.macro?.details?.economicCycle || 'unknown';
    
    if (economicCycle === 'expansion') {
      // Cyclical sectors favored
      const cyclicalSectors = ['Technology', 'Consumer Cyclical', 'Financials'];
      if (cyclicalSectors.includes(asset.sector)) {
        actionType = 'BUY';
        confidence = 75;
        reasoning.push(`${asset.sector} should benefit from economic expansion`);
        supportingEvidence.push('Cyclical sector in expansion');
      }
    } else if (economicCycle === 'recession' || economicCycle === 'slowdown') {
      // Defensive sectors favored
      const defensiveSectors = ['Healthcare', 'Utilities', 'Consumer Staples'];
      if (defensiveSectors.includes(asset.sector)) {
        actionType = 'BUY';
        confidence = 70;
        reasoning.push(`${asset.sector} provides defensive positioning in ${economicCycle}`);
        supportingEvidence.push('Defensive sector in downturn');
      } else {
        actionType = 'WAIT';
        confidence = 65;
        reasoning.push(`${economicCycle} conditions favor defensive positioning`);
        keyRisks.push('Economic downturn risk');
      }
    }
    
    // Interest rate analysis
    const interestRateTrend = analysis.macro?.details?.interestRateTrend || 'unknown';
    if (interestRateTrend === 'high') {
      if (asset.sector === 'Financials') {
        if (actionType === 'HOLD') {
          actionType = 'BUY';
          confidence = 70;
        }
        reasoning.push('Financials benefit from high interest rates');
        supportingEvidence.push('Rate-sensitive sector');
      } else if (asset.sector === 'Technology') {
        if (actionType === 'BUY') {
          actionType = 'WAIT';
          confidence -= 15;
        }
        keyRisks.push('High rates pressure growth stocks');
      }
    }
    
    // Inflation analysis
    const inflationTrend = analysis.macro?.details?.inflationTrend || 'unknown';
    if (inflationTrend === 'high') {
      if (asset.sector === 'Energy' || asset.sector === 'Materials') {
        if (actionType === 'HOLD') {
          actionType = 'BUY';
          confidence = 70;
        }
        reasoning.push(`${asset.sector} benefits from high inflation`);
        supportingEvidence.push('Inflation hedge');
      }
    }
    
    return {
      member: 'MACRO_ECONOMIST',
      assetId: asset.ticker,
      assetName: asset.name,
      actionType,
      confidence: Math.max(0, Math.min(100, confidence)),
      reasoning: reasoning.join('. ') || 'Macro conditions are neutral',
      supportingEvidence,
      keyRisks,
      timeHorizon: '6-12 months',
    };
  }
  
  /**
   * Reconcile committee votes into final recommendation
   */
  private static reconcileVotes(
    votes: CommitteeVote[],
    profile: UserProfile,
    asset: Asset,
    briefId: string
  ): Recommendation {
    // Count votes by action type
    const voteCounts = new Map<ActionType, number>();
    votes.forEach(vote => {
      voteCounts.set(vote.actionType, (voteCounts.get(vote.actionType) || 0) + 1);
    });
    
    // Determine winning action (simple majority)
    let winningAction: ActionType = 'HOLD';
    let maxVotes = 0;
    voteCounts.forEach((count, action) => {
      if (count > maxVotes) {
        maxVotes = count;
        winningAction = action;
      }
    });
    
    // Calculate weighted confidence based on votes and user preferences
    const avgConfidence = votes.reduce((sum, v) => sum + v.confidence, 0) / votes.length;
    
    // Adjust confidence based on vote distribution
    const voteRatio = maxVotes / votes.length;
    const finalConfidence = Math.round(avgConfidence * (0.5 + voteRatio * 0.5));
    
    // Aggregate supporting evidence
    const allEvidence = votes.flatMap(v => v.supportingEvidence);
    const uniqueEvidence = Array.from(new Set(allEvidence));
    
    // Aggregate key risks
    const allRisks = votes.flatMap(v => v.keyRisks);
    const uniqueRisks = Array.from(new Set(allRisks));
    
    // Build rationale from voting members
    const votingMembers = votes.filter(v => v.actionType === winningAction);
    const rationale = votingMembers.map(v => `${v.member}: ${v.reasoning}`).join('; ');
    
    return {
      id: `rec-${asset.ticker}-${Date.now()}`,
      userId: profile.user_id,
      briefId,
      assetId: asset.ticker,
      assetName: asset.name,
      actionType: winningAction,
      confidence: finalConfidence,
      supportingEvidence: uniqueEvidence.map(e => ({
        category: 'Committee',
        point: e,
        strength: 'moderate' as const,
      })),
      keyRisks: uniqueRisks.map(r => ({
        risk: r,
        probability: 'medium' as const,
        impact: 'medium' as const,
      })),
      rationale: `Committee consensus (${maxVotes}/${votes.length}): ${winningAction}. ${rationale}`,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
  }
  
  /**
   * Calculate confidence breakdown by category
   */
  private static calculateConfidenceBreakdown(analysis: any, votes: CommitteeVote[]): ConfidenceBreakdown {
    const breakdown: ConfidenceBreakdown = {
      portfolio: 70,
      marketData: 75,
      macro: 65,
      valuation: 70,
      earnings: 60,
    };
    
    // Adjust based on analysis results
    if (analysis.risk) {
      breakdown.portfolio = Math.round(100 - analysis.risk.score);
    }
    
    if (analysis.macro) {
      breakdown.macro = analysis.macro.score;
    }
    
    if (analysis.diversification) {
      breakdown.portfolio = Math.min(breakdown.portfolio, analysis.diversification.score);
    }
    
    // Adjust based on vote confidence
    const avgVoteConfidence = votes.reduce((sum, v) => sum + v.confidence, 0) / votes.length;
    breakdown.marketData = Math.round(avgVoteConfidence);
    
    return breakdown;
  }
  
  /**
   * Extract supporting evidence from votes
   */
  private static extractSupportingEvidence(votes: CommitteeVote[]): string[] {
    const allEvidence = votes.flatMap(v => v.supportingEvidence);
    return Array.from(new Set(allEvidence)).slice(0, 5);
  }
  
  /**
   * Extract counter arguments from dissenting votes
   */
  private static extractCounterArguments(votes: CommitteeVote[]): string[] {
    const counterArgs: string[] = [];
    
    // Find the most common action
    const actionCounts = new Map<ActionType, number>();
    votes.forEach(v => {
      actionCounts.set(v.actionType, (actionCounts.get(v.actionType) || 0) + 1);
    });
    
    let mostCommonAction: ActionType = 'HOLD';
    let maxCount = 0;
    Array.from(actionCounts.entries()).forEach(([action, count]) => {
      if (count > maxCount) {
        maxCount = count;
        mostCommonAction = action;
      }
    });
    
    // Get reasoning from dissenting members
    votes.filter(v => v.actionType !== mostCommonAction).forEach(v => {
      counterArgs.push(`${v.member}: ${v.reasoning}`);
    });
    
    return counterArgs.slice(0, 3);
  }
  
  /**
   * Determine consensus level
   */
  private static determineConsensusLevel(votes: CommitteeVote[]): 'unanimous' | 'strong' | 'moderate' | 'divided' {
    const actionCounts = new Map<ActionType, number>();
    votes.forEach(v => {
      actionCounts.set(v.actionType, (actionCounts.get(v.actionType) || 0) + 1);
    });
    
    const maxCount = Math.max(...Array.from(actionCounts.values()));
    const totalVotes = votes.length;
    const ratio = maxCount / totalVotes;
    
    if (ratio === 1) return 'unanimous';
    if (ratio >= 0.8) return 'strong';
    if (ratio >= 0.6) return 'moderate';
    return 'divided';
  }
  
  /**
   * Get primary recommendation for morning brief
   */
  static getPrimaryRecommendation(
    committeeRecommendations: CommitteeRecommendation[],
    profile: UserProfile
  ): string {
    if (committeeRecommendations.length === 0) {
      return 'Committee recommends holding current positions and monitoring market conditions.';
    }
    
    // Prioritize BUY recommendations with high confidence
    const buyRecs = committeeRecommendations.filter(r => r.finalRecommendation.actionType === 'BUY');
    if (buyRecs.length > 0) {
      const topBuy = buyRecs.sort((a, b) => b.finalRecommendation.confidence - a.finalRecommendation.confidence)[0];
      return `Committee recommends ${topBuy.finalRecommendation.actionType} ${topBuy.finalRecommendation.assetId} with ${topBuy.consensusLevel} consensus (${topBuy.finalRecommendation.confidence}% confidence): ${topBuy.finalRecommendation.rationale}`;
    }
    
    // Prioritize REBALANCE recommendations
    const rebalanceRecs = committeeRecommendations.filter(r => r.finalRecommendation.actionType === 'REBALANCE');
    if (rebalanceRecs.length > 0) {
      const topRebalance = rebalanceRecs.sort((a, b) => b.finalRecommendation.confidence - a.finalRecommendation.confidence)[0];
      return `Committee recommends ${topRebalance.finalRecommendation.actionType} portfolio with ${topRebalance.consensusLevel} consensus: ${topRebalance.finalRecommendation.rationale}`;
    }
    
    // Default to highest confidence recommendation
    const topRec = committeeRecommendations.sort((a, b) => b.finalRecommendation.confidence - a.finalRecommendation.confidence)[0];
    return `Committee recommends ${topRec.finalRecommendation.actionType} ${topRec.finalRecommendation.assetId} with ${topRec.consensusLevel} consensus (${topRec.finalRecommendation.confidence}% confidence): ${topRec.finalRecommendation.rationale}`;
  }
  
  /**
   * Calculate overall confidence level
   */
  static calculateOverallConfidence(
    committeeRecommendations: CommitteeRecommendation[],
    analysisResults: any
  ): number {
    if (committeeRecommendations.length === 0) return 50;
    
    // Average confidence of final recommendations
    const avgRecConfidence = committeeRecommendations.reduce(
      (sum, r) => sum + r.finalRecommendation.confidence,
      0
    ) / committeeRecommendations.length;
    
    // Adjust based on consensus levels
    const consensusBonus = committeeRecommendations.reduce((sum, r) => {
      if (r.consensusLevel === 'unanimous') return sum + 10;
      if (r.consensusLevel === 'strong') return sum + 5;
      return sum;
    }, 0) / committeeRecommendations.length;
    
    return Math.max(0, Math.min(100, Math.round(avgRecConfidence + consensusBonus)));
  }
}
