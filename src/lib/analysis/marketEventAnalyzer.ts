import { AnalysisResult, AnalysisType, MarketEvent } from '@/types/intelligence';
import { UserProfile, Asset } from '@/types/database';

/**
 * Market Event Analyzer
 * Analyzes market events and their potential impact on portfolio
 */
export class MarketEventAnalyzer {
  /**
   * Analyze market events for a user's portfolio
   */
  static analyze(
    userProfile: UserProfile,
    assets: Asset[],
    marketEvents: any[] // Will be typed as MarketEvent[] when integrated
  ): AnalysisResult {
    const now = new Date();
    
    // Calculate impact score (0-100, higher = more significant events)
    const impactScore = this.calculateImpactScore(userProfile, assets, marketEvents);
    
    // Determine risk level based on event impact
    const riskLevel = this.determineRiskLevel(impactScore);
    
    // Generate event summary
    const summary = this.generateEventSummary(marketEvents, userProfile);
    
    // Calculate detailed event analysis
    const details = this.calculateEventDetails(userProfile, assets, marketEvents);
    
    return {
      id: `market-event-${now.getTime()}`,
      userId: userProfile.user_id,
      analysisType: AnalysisType.MARKET_EVENT,
      score: impactScore,
      riskLevel,
      summary,
      details,
      analyzedAt: now,
    };
  }
  
  /**
   * Calculate impact score based on market events
   */
  private static calculateImpactScore(
    profile: UserProfile,
    assets: Asset[],
    events: any[]
  ): number {
    if (events.length === 0) return 0;
    
    const now = new Date();
    let totalImpact = 0;
    const watchlistTickers = profile.watchlist_tickers || [];
    const preferredSectors = profile.preferred_assets || [];
    
    events.forEach(event => {
      let eventImpact = 50; // Base impact
      
      // Adjust based on event type
      if (event.eventType === 'EARNINGS') eventImpact += 20;
      if (event.eventType === 'REGULATORY') eventImpact += 30;
      if (event.eventType === 'PRODUCT_LAUNCH') eventImpact += 15;
      
      // Adjust based on impact level
      if (event.impact === 'HIGH_POSITIVE' || event.impact === 'HIGH_NEGATIVE') {
        eventImpact += 25;
      } else if (event.impact === 'POSITIVE' || event.impact === 'NEGATIVE') {
        eventImpact += 10;
      }
      
      // Adjust based on relevance to user's portfolio
      if (event.ticker && watchlistTickers.includes(event.ticker)) {
        eventImpact += 20; // Direct relevance
      }
      
      // Adjust based on sector relevance
      if (event.ticker) {
        const asset = assets.find(a => a.ticker === event.ticker);
        if (asset && preferredSectors.includes(asset.sector)) {
          eventImpact += 10;
        }
      }
      
      // Adjust based on recency (more recent = higher impact)
      const daysSinceEvent = Math.floor((now.getTime() - new Date(event.eventDate).getTime()) / (1000 * 60 * 60 * 24));
      if (daysSinceEvent <= 1) eventImpact += 15;
      else if (daysSinceEvent <= 7) eventImpact += 10;
      else if (daysSinceEvent <= 30) eventImpact += 5;
      
      totalImpact += eventImpact;
    });
    
    // Normalize to 0-100 scale
    const maxPossibleImpact = events.length * 100;
    const normalizedScore = (totalImpact / maxPossibleImpact) * 100;
    
    return Math.round(normalizedScore);
  }
  
  /**
   * Determine risk level based on event impact
   */
  private static determineRiskLevel(score: number): 'LOW' | 'MEDIUM' | 'HIGH' {
    if (score < 30) return 'LOW';
    if (score < 60) return 'MEDIUM';
    return 'HIGH';
  }
  
  /**
   * Generate event summary
   */
  private static generateEventSummary(events: any[], profile: UserProfile): string {
    if (events.length === 0) {
      return 'No significant market events detected for your portfolio in the current period.';
    }
    
    const highImpactEvents = events.filter(e => 
      e.impact === 'HIGH_POSITIVE' || e.impact === 'HIGH_NEGATIVE'
    );
    const relevantEvents = events.filter(e => 
      e.ticker && profile.watchlist_tickers?.includes(e.ticker)
    );
    
    if (highImpactEvents.length > 0) {
      return `${highImpactEvents.length} high-impact market events detected, including ${relevantEvents.length} events directly affecting your watchlist. Review these events carefully as they may significantly impact your portfolio.`;
    } else if (relevantEvents.length > 0) {
      return `${relevantEvents.length} market events affecting your watchlist detected. Monitor these events for potential portfolio impact.`;
    } else {
      return `${events.length} market events detected in the broader market. While none directly affect your current holdings, they may present opportunities or risks worth monitoring.`;
    }
  }
  
  /**
   * Calculate detailed event analysis
   */
  private static calculateEventDetails(
    profile: UserProfile,
    assets: Asset[],
    events: any[]
  ) {
    // Categorize events by type
    const eventsByType = this.categorizeEventsByType(events);
    
    // Categorize events by impact
    const eventsByImpact = this.categorizeEventsByImpact(events);
    
    // Identify relevant events for user's portfolio
    const relevantEvents = this.identifyRelevantEvents(profile, assets, events);
    
    // Generate event-based recommendations
    const recommendations = this.generateEventRecommendations(relevantEvents, profile);
    
    // Upcoming events
    const upcomingEvents = this.getUpcomingEvents(events);
    
    return {
      totalEvents: events.length,
      eventsByType,
      eventsByImpact,
      relevantEvents,
      recommendations,
      upcomingEvents,
      highImpactCount: events.filter(e => 
        e.impact === 'HIGH_POSITIVE' || e.impact === 'HIGH_NEGATIVE'
      ).length,
      relevantCount: relevantEvents.length,
    };
  }
  
  /**
   * Categorize events by type
   */
  private static categorizeEventsByType(events: any[]) {
    const typeMap = new Map<string, number>();
    
    events.forEach(event => {
      const type = event.eventType || 'OTHER';
      typeMap.set(type, (typeMap.get(type) || 0) + 1);
    });
    
    return Array.from(typeMap.entries()).map(([type, count]) => ({
      type,
      count,
    }));
  }
  
  /**
   * Categorize events by impact
   */
  private static categorizeEventsByImpact(events: any[]) {
    const impactMap = new Map<string, number>();
    
    events.forEach(event => {
      const impact = event.impact || 'NEUTRAL';
      impactMap.set(impact, (impactMap.get(impact) || 0) + 1);
    });
    
    return Array.from(impactMap.entries()).map(([impact, count]) => ({
      impact,
      count,
    }));
  }
  
  /**
   * Identify events relevant to user's portfolio
   */
  private static identifyRelevantEvents(profile: UserProfile, assets: Asset[], events: any[]) {
    const watchlistTickers = profile.watchlist_tickers || [];
    const preferredSectors = profile.preferred_assets || [];
    
    return events
      .filter(event => {
        // Direct ticker match
        if (event.ticker && watchlistTickers.includes(event.ticker)) {
          return true;
        }
        
        // Sector match
        if (event.ticker) {
          const asset = assets.find(a => a.ticker === event.ticker);
          if (asset && preferredSectors.includes(asset.sector)) {
            return true;
          }
        }
        
        return false;
      })
      .map(event => ({
        ticker: event.ticker,
        eventType: event.eventType,
        title: event.title,
        impact: event.impact,
        eventDate: event.eventDate,
        relevance: event.ticker && watchlistTickers.includes(event.ticker) ? 'direct' : 'sector',
      }));
  }
  
  /**
   * Generate event-based recommendations
   */
  private static generateEventRecommendations(relevantEvents: any[], profile: UserProfile) {
    const recommendations: string[] = [];
    
    if (relevantEvents.length === 0) {
      recommendations.push('No immediate actions required based on current market events.');
      return recommendations;
    }
    
    // Check for high-impact negative events
    const negativeEvents = relevantEvents.filter(e => 
      e.impact === 'HIGH_NEGATIVE' || e.impact === 'NEGATIVE'
    );
    
    if (negativeEvents.length > 0) {
      recommendations.push(`Review positions affected by ${negativeEvents.length} negative market events. Consider defensive measures if risk tolerance is low.`);
    }
    
    // Check for high-impact positive events
    const positiveEvents = relevantEvents.filter(e => 
      e.impact === 'HIGH_POSITIVE' || e.impact === 'POSITIVE'
    );
    
    if (positiveEvents.length > 0) {
      recommendations.push(`${positiveEvents.length} positive market events detected. Consider increasing exposure if aligned with investment strategy.`);
    }
    
    // Check for earnings events
    const earningsEvents = relevantEvents.filter(e => e.eventType === 'EARNINGS');
    if (earningsEvents.length > 0) {
      recommendations.push(`Review earnings reports for ${earningsEvents.length} companies in your watchlist. Assess guidance and outlook implications.`);
    }
    
    // Check for regulatory events
    const regulatoryEvents = relevantEvents.filter(e => e.eventType === 'REGULATORY');
    if (regulatoryEvents.length > 0) {
      recommendations.push(`Monitor regulatory developments affecting ${regulatoryEvents.length} holdings. Regulatory changes may impact long-term prospects.`);
    }
    
    return recommendations;
  }
  
  /**
   * Get upcoming events
   */
  private static getUpcomingEvents(events: any[]) {
    const now = new Date();
    const upcoming = events
      .filter(event => new Date(event.eventDate) > now)
      .sort((a, b) => new Date(a.eventDate).getTime() - new Date(b.eventDate).getTime())
      .slice(0, 5)
      .map(event => ({
        ticker: event.ticker,
        eventType: event.eventType,
        title: event.title,
        eventDate: event.eventDate,
        daysUntil: Math.floor((new Date(event.eventDate).getTime() - now.getTime()) / (1000 * 60 * 60 * 24)),
      }));
    
    return upcoming;
  }
}
