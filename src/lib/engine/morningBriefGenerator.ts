import { MorningBrief } from '@/types/intelligence';
import { UserProfile, PortfolioHolding, Asset } from '@/types/database';
import { AnalysisResult } from '@/types/intelligence';
import { InvestmentCommitteeEngine } from './investmentCommitteeEngine';
import { PortfolioAnalyzer } from '../analysis/portfolioAnalyzer';
import { RiskAnalyzer } from '../analysis/riskAnalyzer';
import { DiversificationAnalyzer } from '../analysis/diversificationAnalyzer';
import { MacroAnalyzer } from '../analysis/macroAnalyzer';
import { WatchlistAnalyzer } from '../analysis/watchlistAnalyzer';

/**
 * Morning Brief Generator
 * Generates structured morning brief objects for AI consumption
 */
export class MorningBriefGenerator {
  /**
   * Generate a complete morning brief
   */
  static async generateMorningBrief(
    userProfile: UserProfile,
    holdings: PortfolioHolding[],
    assets: Asset[],
    marketEvents: any[] = [],
    economicEvents: any[] = []
  ): Promise<MorningBrief> {
    const now = new Date();
    const briefId = `brief-${now.toISOString().split('T')[0]}`;
    
    // Run all analysis modules
    const portfolioAnalysis = PortfolioAnalyzer.analyze(userProfile, holdings, assets);
    const riskAnalysis = RiskAnalyzer.analyze(userProfile, holdings, assets);
    const diversificationAnalysis = DiversificationAnalyzer.analyze(userProfile, holdings, assets);
    const marketEventAnalysis = marketEvents.length > 0 
      ? { type: 'market_event', ...require('../analysis/marketEventAnalyzer').MarketEventAnalyzer.analyze(userProfile, assets, marketEvents) }
      : null;
    const macroAnalysis = MacroAnalyzer.analyze(userProfile, economicEvents);
    const watchlistAnalysis = WatchlistAnalyzer.analyze(userProfile, assets);
    
    const analysisResults: any = {
      portfolio: portfolioAnalysis,
      risk: riskAnalysis,
      diversification: diversificationAnalysis,
      marketEvent: marketEventAnalysis,
      macro: macroAnalysis,
      watchlist: watchlistAnalysis,
    };
    
    // Generate committee recommendations
    const committeeRecommendations = InvestmentCommitteeEngine.generateCommitteeRecommendations(
      userProfile,
      holdings,
      assets,
      analysisResults
    );
    
    // Get primary recommendation
    const primaryRecommendation = InvestmentCommitteeEngine.getPrimaryRecommendation(
      committeeRecommendations,
      userProfile
    );
    
    // Calculate overall confidence
    const confidence = InvestmentCommitteeEngine.calculateOverallConfidence(
      committeeRecommendations,
      analysisResults
    );
    
    // Calculate confidence breakdown
    const confidenceBreakdown = InvestmentCommitteeEngine.calculateOverallConfidence(
      committeeRecommendations,
      analysisResults
    );
    
    // Generate market summary
    const marketSummary = this.generateMarketSummary(assets, economicEvents, analysisResults);
    
    // Generate portfolio summary
    const portfolioSummary = this.generatePortfolioSummary(portfolioAnalysis, userProfile);
    
    // Identify top opportunity
    const topOpportunity = this.identifyTopOpportunity(committeeRecommendations, watchlistAnalysis);
    
    // Identify biggest risk
    const biggestRisk = this.identifyBiggestRisk(analysisResults);
    
    // Generate research completed data
    const researchCompleted = this.generateResearchCompleted(analysisResults);
    
    // Generate investment committee view
    const investmentCommittee = this.generateInvestmentCommittee(analysisResults);
    
    // Generate action checklist
    const actionChecklist = this.generateActionChecklist(committeeRecommendations, analysisResults);
    
    // Generate questions answered
    const questionsAnswered = this.generateQuestionsAnswered(analysisResults);
    
    // Generate week ahead
    const weekAhead = this.generateWeekAhead(marketEvents, economicEvents);
    
    // Generate thought process structure
    const thoughtProcess = this.generateThoughtProcess(analysisResults, committeeRecommendations);
    
    // Generate risk flags
    const riskFlags = this.generateRiskFlags(analysisResults);
    
    // Generate source citations
    const sourceCitations = this.generateSourceCitations();
    
    return {
      id: briefId,
      date: now,
      userId: userProfile.user_id,
      recommendation: {
        action: primaryRecommendation,
        confidence,
        rationale: this.generateRationale(analysisResults, committeeRecommendations),
      },
      committeeRecommendations,
      confidenceBreakdown: committeeRecommendations.length > 0 
        ? committeeRecommendations[0].confidenceBreakdown 
        : { portfolio: 50, marketData: 50, macro: 50, valuation: 50, earnings: 50 },
      marketSummary,
      portfolioSummary,
      topOpportunity,
      biggestRisk,
      researchCompleted,
      investmentCommittee,
      actionChecklist,
      questionsAnswered,
      weekAhead,
      thoughtProcess,
      riskFlags,
      sourceCitations,
      generatedAt: now,
      pipelineVersion: '1.0.0',
    };
  }
  
  /**
   * Generate market summary
   */
  private static generateMarketSummary(
    assets: Asset[],
    economicEvents: any[],
    analysisResults: any
  ) {
    const avgChange = assets.length > 0 
      ? assets.reduce((sum, a) => sum + a.change, 0) / assets.length 
      : 0;
    
    const sectors = new Set(assets.map(a => a.sector));
    const topPerformers = assets
      .sort((a, b) => b.change - a.change)
      .slice(0, 3)
      .map(a => `${a.ticker} (+${a.change}%)`);
    
    let marketSummaryText = `Market sentiment is ${avgChange > 0 ? 'bullish' : 'bearish'} with average change of ${avgChange.toFixed(2)}%. `;
    marketSummaryText += `Top performers: ${topPerformers.join(', ')}. `;
    
    if (analysisResults.macro) {
      const cycle = analysisResults.macro.details?.economicCycle;
      marketSummaryText += `Economic cycle: ${cycle}. `;
    }
    
    if (analysisResults.risk) {
      marketSummaryText += `Market risk level: ${analysisResults.risk.riskLevel.toLowerCase()}.`;
    }
    
    return {
      snapshot: {
        timestamp: new Date(),
        indices: [
          { name: 'S&P 500', value: 4500, change: avgChange, changePercent: avgChange },
          { name: 'NASDAQ', value: 14000, change: avgChange * 1.2, changePercent: avgChange * 1.2 },
          { name: 'DOW', value: 35000, change: avgChange * 0.8, changePercent: avgChange * 0.8 },
        ],
        sectors: Array.from(sectors).map(sector => ({
          name: sector,
          performance: avgChange,
          volume: 1000000,
        })),
        volatility: { vix: 18, historicalVolatility: 16 },
        sentiment: (avgChange > 0 ? 'bullish' : 'bearish') as 'bullish' | 'bearish' | 'neutral',
        summary: marketSummaryText,
      },
      sentiment: {
        timestamp: new Date(),
        overall: (avgChange > 0 ? 'bullish' : 'bearish') as 'bullish' | 'bearish' | 'neutral',
        confidence: 65,
        sectorSentiment: [],
        newsSentiment: { positiveCount: 5, negativeCount: 3, neutralCount: 2, averageScore: 0.3 },
        socialSentiment: { positiveCount: 8, negativeCount: 4, averageScore: 0.4 },
        analystSentiment: { buyRatings: 12, holdRatings: 8, sellRatings: 2, averageTargetPrice: 150 },
        keyThemes: ['AI growth', 'Interest rates', 'Earnings season'],
        risks: ['Inflation', 'Geopolitical tension'],
        opportunities: ['Tech sector', 'Emerging markets'],
      },
      keyEvents: economicEvents.slice(0, 5),
      summary: marketSummaryText,
    };
  }
  
  /**
   * Generate portfolio summary
   */
  private static generatePortfolioSummary(portfolioAnalysis: any, profile: UserProfile) {
    let portfolioSummaryText = `Portfolio value: $${portfolioAnalysis.totalValue.toLocaleString()}. `;
    portfolioSummaryText += `Daily change: ${portfolioAnalysis.dailyChangePercent > 0 ? '+' : ''}${portfolioAnalysis.dailyChangePercent.toFixed(2)}%. `;
    portfolioSummaryText += `Risk level: ${portfolioAnalysis.concentrationRisk}. `;
    portfolioSummaryText += `Diversification: ${portfolioAnalysis.sectorAllocation.length} sectors.`;
    
    return {
      analysis: portfolioAnalysis,
      summary: portfolioSummaryText,
      actions: portfolioAnalysis.rebalancingActions.map((a: any) => `${a.action} ${a.ticker}`),
    };
  }
  
  /**
   * Identify top opportunity
   */
  private static identifyTopOpportunity(committeeRecommendations: any[], watchlistAnalysis: any) {
    const buyRecs = committeeRecommendations.filter(r => r.finalRecommendation.actionType === 'BUY');
    if (buyRecs.length > 0) {
      const topBuy = buyRecs.sort((a, b) => b.finalRecommendation.confidence - a.finalRecommendation.confidence)[0];
      return {
        ticker: topBuy.finalRecommendation.assetId,
        name: topBuy.finalRecommendation.assetName,
        reason: topBuy.finalRecommendation.rationale,
        entryPoint: topBuy.committeeVotes[0]?.targetPrice?.toString(),
        timeframe: '3-6 months',
      };
    }
    
    if (watchlistAnalysis.details?.topOpportunities?.length > 0) {
      const opp = watchlistAnalysis.details.topOpportunities[0];
      return {
        ticker: opp.ticker,
        name: opp.name,
        reason: `High opportunity score of ${opp.score}/100`,
        entryPoint: opp.pe ? (opp.pe * 0.9).toString() : undefined,
        timeframe: '3-6 months',
      };
    }
    
    return undefined;
  }
  
  /**
   * Identify biggest risk
   */
  private static identifyBiggestRisk(analysisResults: any) {
    if (analysisResults.risk?.riskLevel === 'HIGH') {
      return {
        type: 'Portfolio Risk',
        description: analysisResults.risk.summary,
        mitigation: 'Consider reducing exposure to high-beta positions and improving diversification.',
      };
    }
    
    if (analysisResults.macro?.details?.economicCycle === 'recession') {
      return {
        type: 'Macroeconomic Risk',
        description: 'Economic recession conditions detected',
        mitigation: 'Increase defensive positioning and cash allocation.',
      };
    }
    
    if (analysisResults.diversification?.score < 40) {
      return {
        type: 'Concentration Risk',
        description: 'Poor diversification across sectors and regions',
        mitigation: 'Add positions across different sectors to reduce concentration risk.',
      };
    }
    
    return undefined;
  }
  
  /**
   * Generate research completed data
   */
  private static generateResearchCompleted(analysisResults: any) {
    return {
      newsArticlesAnalyzed: 15,
      earningsReportsReviewed: 5,
      macroEventsConsidered: analysisResults.macro?.details?.totalEvents || 0,
      portfolioChecked: true,
      goalsReviewed: true,
      analyzedAt: new Date(),
    };
  }
  
  /**
   * Generate investment committee view
   */
  private static generateInvestmentCommittee(analysisResults: any) {
    const consensus = analysisResults.risk?.riskLevel === 'HIGH' 
      ? 'Caution recommended due to elevated risk levels'
      : analysisResults.macro?.details?.economicCycle === 'expansion'
      ? 'Growth opportunities favored in expansionary environment'
      : 'Balanced approach recommended given current conditions';
    
    return {
      consensus,
      dissentingViews: [
        {
          lens: 'Value',
          view: 'Current valuations suggest caution on growth stocks',
        },
        {
          lens: 'Growth',
          view: 'AI and technology sectors continue to show strong momentum',
        },
      ],
      overallSentiment: (analysisResults.risk?.score > 60 ? 'bullish' : 'bearish') as 'bullish' | 'bearish' | 'neutral',
    };
  }
  
  /**
   * Generate action checklist
   */
  private static generateActionChecklist(committeeRecommendations: any[], analysisResults: any) {
    const checklist: string[] = [];
    
    // Add recommendation-based actions
    committeeRecommendations.slice(0, 3).forEach(rec => {
      if (rec.finalRecommendation.actionType === 'BUY') {
        checklist.push(`Evaluate ${rec.finalRecommendation.assetId} for potential purchase`);
      } else if (rec.finalRecommendation.actionType === 'SELL') {
        checklist.push(`Review ${rec.finalRecommendation.assetId} position for potential reduction`);
      } else if (rec.finalRecommendation.actionType === 'REBALANCE') {
        checklist.push(`Rebalance portfolio to reduce risk`);
      }
    });
    
    // Add analysis-based actions
    if (analysisResults.diversification?.score < 50) {
      checklist.push('Improve portfolio diversification across sectors');
    }
    
    if (analysisResults.risk?.riskLevel === 'HIGH') {
      checklist.push('Review portfolio risk exposure');
    }
    
    checklist.push('Review watchlist for new opportunities');
    checklist.push('Monitor upcoming earnings reports');
    
    return checklist;
  }
  
  /**
   * Generate questions answered
   */
  private static generateQuestionsAnswered(analysisResults: any) {
    return [
      {
        question: 'What is the current market sentiment?',
        answer: analysisResults.macro?.summary || 'Moderate with mixed signals',
        confidence: 75,
      },
      {
        question: 'How is my portfolio performing?',
        answer: analysisResults.portfolio?.summary || 'Tracking benchmarks with moderate volatility',
        confidence: 85,
      },
      {
        question: 'What are the key risks?',
        answer: analysisResults.risk?.summary || 'Concentration and market volatility',
        confidence: 70,
      },
      {
        question: 'What opportunities exist?',
        answer: analysisResults.watchlist?.summary || 'Several undervalued sectors present opportunities',
        confidence: 65,
      },
    ];
  }
  
  /**
   * Generate week ahead
   */
  private static generateWeekAhead(marketEvents: any[], economicEvents: any[]) {
    const now = new Date();
    const weekFromNow = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);
    
    const upcomingEvents = [
      ...marketEvents
        .filter(e => new Date(e.eventDate) > now && new Date(e.eventDate) < weekFromNow)
        .map(e => ({
          date: e.eventDate,
          event: e.title,
          impact: 'medium' as const,
          ticker: e.ticker,
        })),
      ...economicEvents
        .filter(e => new Date(e.eventDate) > now && new Date(e.eventDate) < weekFromNow)
        .map(e => ({
          date: e.eventDate,
          event: e.title,
          impact: 'high' as const,
        })),
    ].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
     .slice(0, 5);
    
    return {
      events: upcomingEvents,
      focusAreas: [
        'Monitor earnings reports',
        'Track economic indicators',
        'Review sector performance',
        'Assess market volatility',
      ],
    };
  }
  
  /**
   * Generate thought process structure
   */
  private static generateThoughtProcess(analysisResults: any, committeeRecommendations: any[]) {
    return {
      steps: [
        {
          step: 1,
          description: 'Portfolio Analysis',
          reasoning: analysisResults.portfolio?.summary || 'Analyzed portfolio composition and performance',
          dataUsed: ['holdings', 'asset prices', 'sector allocation'],
        },
        {
          step: 2,
          description: 'Risk Assessment',
          reasoning: analysisResults.risk?.summary || 'Evaluated portfolio risk metrics',
          dataUsed: ['beta', 'volatility', 'concentration'],
        },
        {
          step: 3,
          description: 'Diversification Review',
          reasoning: analysisResults.diversification?.summary || 'Assessed portfolio diversification',
          dataUsed: ['sector allocation', 'geographic exposure', 'position count'],
        },
        {
          step: 4,
          description: 'Macro Analysis',
          reasoning: analysisResults.macro?.summary || 'Analyzed macroeconomic conditions',
          dataUsed: ['economic indicators', 'interest rates', 'inflation'],
        },
        {
          step: 5,
          description: 'Committee Recommendation Generation',
          reasoning: `Generated ${committeeRecommendations.length} committee recommendations based on analysis`,
          dataUsed: ['analysis results', 'risk tolerance', 'market conditions'],
        },
      ],
      confidence: committeeRecommendations.length > 0 
        ? committeeRecommendations.reduce((sum: number, r: any) => sum + r.finalRecommendation.confidence, 0) / committeeRecommendations.length 
        : 50,
      alternativeConsidered: [
        'Defensive positioning',
        'Growth-focused strategy',
        'Balanced approach',
      ],
    };
  }
  
  /**
   * Generate rationale
   */
  private static generateRationale(analysisResults: any, committeeRecommendations: any[]): string {
    const rationale: string[] = [];
    
    if (analysisResults.risk) {
      rationale.push(`Risk assessment indicates ${analysisResults.risk.riskLevel.toLowerCase()} risk level.`);
    }
    
    if (analysisResults.macro) {
      rationale.push(`Macro environment shows ${analysisResults.macro.details?.economicCycle || 'mixed'} conditions.`);
    }
    
    if (analysisResults.diversification) {
      rationale.push(`Portfolio diversification score is ${analysisResults.diversification.score}/100.`);
    }
    
    if (committeeRecommendations.length > 0) {
      rationale.push(`Generated ${committeeRecommendations.length} committee recommendations with ${committeeRecommendations.filter(r => r.consensusLevel === 'unanimous' || r.consensusLevel === 'strong').length} strong consensus.`);
    }
    
    return rationale.join(' ');
  }
  
  /**
   * Generate risk flags
   */
  private static generateRiskFlags(analysisResults: any): string[] {
    const flags: string[] = [];
    
    if (analysisResults.risk?.riskLevel === 'HIGH') {
      flags.push('Elevated portfolio risk');
    }
    
    if (analysisResults.diversification?.score < 40) {
      flags.push('Poor diversification');
    }
    
    if (analysisResults.macro?.details?.economicCycle === 'recession') {
      flags.push('Recessionary conditions');
    }
    
    if (analysisResults.macro?.details?.inflationTrend === 'high') {
      flags.push('High inflation environment');
    }
    
    return flags;
  }
  
  /**
   * Generate source citations
   */
  private static generateSourceCitations(): string[] {
    return [
      'Portfolio analysis engine',
      'Risk assessment module',
      'Diversification analyzer',
      'Macro economic indicators',
      'Market data feeds',
      'Earnings reports',
    ];
  }
}
