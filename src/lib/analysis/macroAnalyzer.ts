import { AnalysisResult, AnalysisType, EconomicEvent, EconomicEventType } from '@/types/intelligence';
import { UserProfile } from '@/types/database';

/**
 * Macro Analyzer
 * Analyzes macroeconomic indicators and their impact on investment strategy
 */
export class MacroAnalyzer {
  /**
   * Analyze macroeconomic conditions
   */
  static analyze(
    userProfile: UserProfile,
    economicEvents: EconomicEvent[]
  ): AnalysisResult {
    const now = new Date();
    
    // Calculate macro impact score (0-100, higher = more significant macro conditions)
    const macroScore = this.calculateMacroScore(userProfile, economicEvents);
    
    // Determine risk level based on macro conditions
    const riskLevel = this.determineRiskLevel(macroScore);
    
    // Generate macro summary
    const summary = this.generateMacroSummary(macroScore, economicEvents, userProfile);
    
    // Calculate detailed macro analysis
    const details = this.calculateMacroDetails(userProfile, economicEvents);
    
    return {
      id: `macro-${now.getTime()}`,
      userId: userProfile.user_id,
      analysisType: AnalysisType.MACRO,
      score: macroScore,
      riskLevel,
      summary,
      details,
      analyzedAt: now,
    };
  }
  
  /**
   * Calculate macro impact score
   */
  private static calculateMacroScore(profile: UserProfile, events: EconomicEvent[]): number {
    if (events.length === 0) return 50; // Neutral baseline
    
    let score = 50;
    const now = new Date();
    
    // Analyze recent economic events (last 30 days)
    const recentEvents = events.filter(event => {
      const daysSince = Math.floor((now.getTime() - new Date(event.eventDate).getTime()) / (1000 * 60 * 60 * 24));
      return daysSince <= 30;
    });
    
    recentEvents.forEach(event => {
      let eventScore = 0;
      
      // Interest rate impact
      if (event.eventType === EconomicEventType.INTEREST_RATE) {
        const rateChange = event.actualValue - event.previousValue;
        if (rateChange > 0.25) {
          eventScore = -20; // Rate hike is negative for equities
        } else if (rateChange < -0.25) {
          eventScore = 20; // Rate cut is positive for equities
        }
      }
      
      // Inflation impact
      if (event.eventType === EconomicEventType.INFLATION_CPI) {
        const inflationRate = event.actualValue;
        if (inflationRate > 4) {
          eventScore = -15; // High inflation is concerning
        } else if (inflationRate < 2) {
          eventScore = -10; // Low inflation may indicate weak demand
        } else {
          eventScore = 10; // Moderate inflation is healthy
        }
      }
      
      // GDP impact
      if (event.eventType === EconomicEventType.GDP) {
        const gdpGrowth = event.actualValue;
        if (gdpGrowth > 3) {
          eventScore = 15; // Strong growth
        } else if (gdpGrowth < 0) {
          eventScore = -25; // Recession
        } else if (gdpGrowth < 2) {
          eventScore = -10; // Slow growth
        }
      }
      
      // Unemployment impact
      if (event.eventType === EconomicEventType.UNEMPLOYMENT) {
        const unemploymentRate = event.actualValue;
        if (unemploymentRate > 6) {
          eventScore = -15; // High unemployment
        } else if (unemploymentRate < 4) {
          eventScore = 10; // Low unemployment
        }
      }
      
      // Adjust based on surprise vs forecast
      if (event.forecastValue) {
        const surprise = Math.abs((event.actualValue - event.forecastValue) / event.forecastValue) * 100;
        if (surprise > 10) {
          eventScore *= 1.5; // Large surprises have amplified impact
        }
      }
      
      score += eventScore;
    });
    
    // Adjust based on user's risk tolerance
    const tolerance = profile.risk_tolerance;
    if (tolerance === 'low' && score < 40) {
      score += 10; // Low risk users prefer stable conditions
    } else if (tolerance === 'high' && score > 60) {
      score -= 5; // High risk users can tolerate volatility
    }
    
    return Math.max(0, Math.min(100, Math.round(score)));
  }
  
  /**
   * Determine risk level based on macro conditions
   */
  private static determineRiskLevel(score: number): 'LOW' | 'MEDIUM' | 'HIGH' {
    // Higher score = better macro conditions = lower risk
    if (score >= 60) return 'LOW';
    if (score >= 40) return 'MEDIUM';
    return 'HIGH';
  }
  
  /**
   * Generate macro summary with actionable insights
   */
  private static generateMacroSummary(
    score: number,
    events: EconomicEvent[],
    profile: UserProfile
  ): string {
    const recentEvents = events.filter(event => {
      const daysSince = Math.floor((new Date().getTime() - new Date(event.eventDate).getTime()) / (1000 * 60 * 60 * 24));
      return daysSince <= 30;
    });
    
    if (recentEvents.length === 0) {
      return 'Limited recent macroeconomic data available. Monitor upcoming economic releases for market direction signals.';
    }
    
    const keyEvents = this.getKeyMacroEvents(recentEvents);
    const cycle = this.assessEconomicCycle(recentEvents);
    
    if (score >= 60) {
      const action = profile.risk_tolerance === 'high' ? 'increase cyclical sector exposure' : 'maintain current allocation with slight growth tilt';
      return `Macroeconomic conditions are favorable (${score}/100) in ${cycle} phase. ${keyEvents.join(' ')}. ${action} while monitoring for inflation and rate changes.`;
    } else if (score >= 40) {
      return `Macroeconomic conditions are mixed (${score}/100) with ${cycle} signals. ${keyEvents.join(' ')}. Maintain balanced positioning with emphasis on quality companies; reduce exposure to highly rate-sensitive sectors.`;
    } else {
      const action = profile.risk_tolerance === 'low' ? 'increase defensive sector allocation and cash position' : 'reduce high-beta exposure and focus on quality';
      return `Macroeconomic conditions are challenging (${score}/100) indicating ${cycle}. ${keyEvents.join(' ')}. ${action} to protect capital during uncertainty.`;
    }
  }
  
  /**
   * Get key macro events for summary
   */
  private static getKeyMacroEvents(events: EconomicEvent[]): string[] {
    const keyEvents: string[] = [];
    
    events.forEach(event => {
      let description = '';
      
      if (event.eventType === EconomicEventType.INTEREST_RATE) {
        const change = event.actualValue - event.previousValue;
        const direction = change > 0 ? 'increased' : 'decreased';
        description = `Interest rates have ${direction} to ${event.actualValue}%`;
      } else if (event.eventType === EconomicEventType.INFLATION_CPI) {
        description = `Inflation at ${event.actualValue}%`;
      } else if (event.eventType === EconomicEventType.GDP) {
        description = `GDP growth at ${event.actualValue}%`;
      } else if (event.eventType === EconomicEventType.UNEMPLOYMENT) {
        description = `Unemployment at ${event.actualValue}%`;
      }
      
      if (description) {
        keyEvents.push(description);
      }
    });
    
    return keyEvents.slice(0, 3);
  }
  
  /**
   * Calculate detailed macro analysis
   */
  private static calculateMacroDetails(profile: UserProfile, events: EconomicEvent[]) {
    const now = new Date();
    const recentEvents = events.filter(event => {
      const daysSince = Math.floor((now.getTime() - new Date(event.eventDate).getTime()) / (1000 * 60 * 60 * 24));
      return daysSince <= 30;
    });
    
    // Categorize events by type
    const eventsByType = this.categorizeEventsByType(recentEvents);
    
    // Assess economic cycle
    const cycle = this.assessEconomicCycle(recentEvents);
    
    // Generate macro recommendations
    const recommendations = this.generateMacroRecommendations(cycle, profile);
    
    // Key indicators
    const keyIndicators = this.extractKeyIndicators(recentEvents);
    
    return {
      totalEvents: recentEvents.length,
      eventsByType,
      economicCycle: cycle,
      recommendations,
      keyIndicators,
      inflationTrend: this.getInflationTrend(recentEvents),
      interestRateTrend: this.getInterestRateTrend(recentEvents),
      growthOutlook: this.getGrowthOutlook(recentEvents),
    };
  }
  
  /**
   * Categorize events by type
   */
  private static categorizeEventsByType(events: EconomicEvent[]) {
    const typeMap = new Map<string, EconomicEvent[]>();
    
    events.forEach(event => {
      const type = event.eventType;
      if (!typeMap.has(type)) {
        typeMap.set(type, []);
      }
      typeMap.get(type)!.push(event);
    });
    
    return Array.from(typeMap.entries()).map(([type, events]) => ({
      type,
      count: events.length,
      latest: events[events.length - 1],
      trend: this.calculateTrend(events),
    }));
  }
  
  /**
   * Calculate trend for a series of events
   */
  private static calculateTrend(events: EconomicEvent[]): 'improving' | 'worsening' | 'stable' {
    if (events.length < 2) return 'stable';
    
    const sorted = [...events].sort((a, b) => 
      new Date(a.eventDate).getTime() - new Date(b.eventDate).getTime()
    );
    
    const first = sorted[0].actualValue;
    const last = sorted[sorted.length - 1].actualValue;
    const change = ((last - first) / Math.abs(first)) * 100;
    
    if (change > 5) return 'improving';
    if (change < -5) return 'worsening';
    return 'stable';
  }
  
  /**
   * Assess economic cycle
   */
  private static assessEconomicCycle(events: EconomicEvent[]): string {
    const gdpEvents = events.filter(e => e.eventType === EconomicEventType.GDP);
    const unemploymentEvents = events.filter(e => e.eventType === EconomicEventType.UNEMPLOYMENT);
    const inflationEvents = events.filter(e => e.eventType === EconomicEventType.INFLATION_CPI);
    
    let cycle = 'unknown';
    
    if (gdpEvents.length > 0) {
      const latestGdp = gdpEvents[gdpEvents.length - 1].actualValue;
      if (latestGdp > 3) cycle = 'expansion';
      else if (latestGdp > 0) cycle = 'recovery';
      else cycle = 'recession';
    }
    
    if (unemploymentEvents.length > 0) {
      const latestUnemployment = unemploymentEvents[unemploymentEvents.length - 1].actualValue;
      if (latestUnemployment > 7 && cycle !== 'recession') {
        cycle = 'slowdown';
      }
    }
    
    return cycle;
  }
  
  /**
   * Generate macro recommendations
   */
  private static generateMacroRecommendations(cycle: string, profile: UserProfile): string[] {
    const recommendations: string[] = [];
    const tolerance = profile.risk_tolerance;
    
    if (cycle === 'expansion') {
      recommendations.push('Economic expansion favors growth-oriented strategies. Consider increasing equity exposure.');
      if (tolerance === 'high') {
        recommendations.push('Cyclical sectors and growth stocks may outperform during expansion.');
      }
    } else if (cycle === 'recovery') {
      recommendations.push('Economic recovery phase favors balanced positioning. Consider cyclicals and consumer discretionary.');
    } else if (cycle === 'slowdown') {
      recommendations.push('Economic slowdown suggests defensive positioning. Focus on quality and dividend-paying stocks.');
      if (tolerance === 'low') {
        recommendations.push('Increase cash allocation and reduce exposure to high-beta sectors.');
      }
    } else if (cycle === 'recession') {
      recommendations.push('Recessionary conditions require defensive strategy. Prioritize capital preservation.');
      recommendations.push('Consider defensive sectors like utilities, healthcare, and consumer staples.');
    } else {
      recommendations.push('Economic cycle unclear. Maintain diversified portfolio and monitor indicators.');
    }
    
    return recommendations;
  }
  
  /**
   * Extract key indicators
   */
  private static extractKeyIndicators(events: EconomicEvent[]) {
    const indicators: any = {};
    
    events.forEach(event => {
      if (!indicators[event.eventType]) {
        indicators[event.eventType] = {
          value: event.actualValue,
          forecast: event.forecastValue,
          previous: event.previousValue,
          date: event.eventDate,
          surprise: event.forecastValue 
            ? ((event.actualValue - event.forecastValue) / event.forecastValue) * 100 
            : 0,
        };
      }
    });
    
    return indicators;
  }
  
  /**
   * Get inflation trend
   */
  private static getInflationTrend(events: EconomicEvent[]): string {
    const inflationEvents = events.filter(e => e.eventType === EconomicEventType.INFLATION_CPI);
    if (inflationEvents.length === 0) return 'unknown';
    
    const latest = inflationEvents[inflationEvents.length - 1].actualValue;
    if (latest > 4) return 'high';
    if (latest > 2) return 'moderate';
    return 'low';
  }
  
  /**
   * Get interest rate trend
   */
  private static getInterestRateTrend(events: EconomicEvent[]): string {
    const rateEvents = events.filter(e => e.eventType === EconomicEventType.INTEREST_RATE);
    if (rateEvents.length === 0) return 'unknown';
    
    const latest = rateEvents[rateEvents.length - 1].actualValue;
    if (latest > 5) return 'high';
    if (latest > 3) return 'moderate';
    return 'low';
  }
  
  /**
   * Get growth outlook
   */
  private static getGrowthOutlook(events: EconomicEvent[]): string {
    const gdpEvents = events.filter(e => e.eventType === EconomicEventType.GDP);
    if (gdpEvents.length === 0) return 'unknown';
    
    const latest = gdpEvents[gdpEvents.length - 1].actualValue;
    if (latest > 3) return 'strong';
    if (latest > 0) return 'moderate';
    return 'weak';
  }
}
