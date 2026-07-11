import { Asset } from '@/types/database';
import { StockSnapshot, MarketSnapshot, EconomicEvent, EarningsEvent } from '@/types/intelligence';
import {
  CompanyFundamentals,
  CompanyProfile,
  FinancialStatements,
  KeyRatios,
  NewsItem,
  NewsSentiment,
} from '../interfaces';

/**
 * Data Normalizer Service
 * Converts provider-specific data formats into internal models
 * Ensures the Intelligence Engine never depends on provider-specific formats
 */
export class DataNormalizer {
  /**
   * Normalize stock snapshot from provider to internal model
   */
  static normalizeStockSnapshot(providerSnapshot: any): StockSnapshot {
    return {
      ticker: providerSnapshot.ticker,
      name: providerSnapshot.name || providerSnapshot.companyName || '',
      sector: providerSnapshot.sector || 'Other',
      region: providerSnapshot.region || 'US',
      currency: providerSnapshot.currency || 'USD',
      price: providerSnapshot.price || providerSnapshot.lastPrice || 0,
      change: providerSnapshot.change || 0,
      changePercent: providerSnapshot.changePercent || providerSnapshot.changePercentage || 0,
      volume: providerSnapshot.volume || 0,
      marketCap: providerSnapshot.marketCap || providerSnapshot.marketCapitalization || 0,
      peRatio: providerSnapshot.peRatio || providerSnapshot.pe || 0,
      pbRatio: providerSnapshot.pbRatio || providerSnapshot.pb || 0,
      psRatio: providerSnapshot.psRatio || providerSnapshot.ps || 0,
      evEbitda: providerSnapshot.evEbitda || providerSnapshot.evEbitda || 0,
      profitMargin: providerSnapshot.profitMargin || 0,
      operatingMargin: providerSnapshot.operatingMargin || 0,
      returnOnEquity: providerSnapshot.returnOnEquity || providerSnapshot.roe || 0,
      returnOnAssets: providerSnapshot.returnOnAssets || providerSnapshot.roa || 0,
      debtToEquity: providerSnapshot.debtToEquity || providerSnapshot.debtToEquity || 0,
      currentRatio: providerSnapshot.currentRatio || 0,
      quickRatio: providerSnapshot.quickRatio || 0,
      interestCoverage: providerSnapshot.interestCoverage || 0,
      revenueGrowth: providerSnapshot.revenueGrowth || 0,
      earningsGrowth: providerSnapshot.earningsGrowth || 0,
      fiftyTwoWeekHigh: providerSnapshot.fiftyTwoWeekHigh || providerSnapshot.week52High || 0,
      fiftyTwoWeekLow: providerSnapshot.fiftyTwoWeekLow || providerSnapshot.week52Low || 0,
      beta: providerSnapshot.beta || 1,
      averageVolume: providerSnapshot.averageVolume || providerSnapshot.avgVolume || 0,
      dividendYield: providerSnapshot.dividendYield || 0,
      dividendPerShare: providerSnapshot.dividendPerShare || 0,
      payoutRatio: providerSnapshot.payoutRatio || 0,
      timestamp: providerSnapshot.timestamp || new Date(),
    };
  }

  /**
   * Normalize market snapshot from provider to internal model
   */
  static normalizeMarketSnapshot(providerSnapshot: any): MarketSnapshot {
    return {
      timestamp: providerSnapshot.timestamp || new Date(),
      indices: (providerSnapshot.indices || []).map((idx: any) => ({
        name: idx.name || idx.index,
        value: idx.value || idx.price || 0,
        change: idx.change || 0,
        changePercent: idx.changePercent || idx.changePercentage || 0,
      })),
      sectors: (providerSnapshot.sectors || []).map((sector: any) => ({
        name: sector.name || sector.sector,
        performance: sector.performance || sector.change || 0,
        volume: sector.volume || 0,
      })),
      volatility: {
        vix: providerSnapshot.volatility?.vix || providerSnapshot.vix || 0,
        historicalVolatility: providerSnapshot.volatility?.historicalVolatility || providerSnapshot.historicalVolatility || 0,
      },
      sentiment: providerSnapshot.sentiment || 'neutral',
      summary: providerSnapshot.summary || '',
    };
  }

  /**
   * Normalize economic event from provider to internal model
   */
  static normalizeEconomicEvent(providerEvent: any): EconomicEvent {
    return {
      id: providerEvent.id || `economic-${Date.now()}`,
      eventType: providerEvent.eventType || providerEvent.type || 'other',
      title: providerEvent.title || providerEvent.name || '',
      description: providerEvent.description || providerEvent.description || '',
      country: providerEvent.country || 'United States',
      eventDate: new Date(providerEvent.eventDate || providerEvent.date),
      actualValue: providerEvent.actualValue || providerEvent.actual || 0,
      forecastValue: providerEvent.forecastValue || providerEvent.forecast || 0,
      previousValue: providerEvent.previousValue || providerEvent.previous || 0,
      surprise: providerEvent.surprise || 0,
      impact: providerEvent.impact || 'medium',
      sentiment: providerEvent.sentiment || 'neutral',
      source: providerEvent.source || 'Unknown',
      url: providerEvent.url,
    };
  }

  /**
   * Normalize earnings event from provider to internal model
   */
  static normalizeEarningsEvent(providerEvent: any): EarningsEvent {
    return {
      id: providerEvent.id || `earnings-${Date.now()}`,
      ticker: providerEvent.ticker || providerEvent.symbol || '',
      name: providerEvent.name || providerEvent.companyName || '',
      fiscalQuarter: providerEvent.fiscalQuarter || providerEvent.quarter || 'Q1',
      fiscalYear: providerEvent.fiscalYear || new Date().getFullYear(),
      reportDate: new Date(providerEvent.reportDate || providerEvent.date),
      earningsPerShare: providerEvent.earningsPerShare || providerEvent.eps || 0,
      revenue: providerEvent.revenue || 0,
      estimatedEPS: providerEvent.estimatedEPS || providerEvent.estimatedEPS || 0,
      estimatedRevenue: providerEvent.estimatedRevenue || 0,
      epsSurprise: providerEvent.epsSurprise || providerEvent.epsSurprise || 0,
      revenueSurprise: providerEvent.revenueSurprise || 0,
      guidance: providerEvent.guidance || '',
      keyHighlights: providerEvent.keyHighlights || [],
      risks: providerEvent.risks || [],
      opportunities: providerEvent.opportunities || [],
    };
  }

  /**
   * Normalize company fundamentals to Asset
   */
  static normalizeFundamentalsToAsset(fundamentals: CompanyFundamentals, ticker: string): Partial<Asset> {
    return {
      ticker,
      beta: fundamentals.beta,
      pe_ratio: fundamentals.peRatio,
      dividend_yield: fundamentals.dividendYield,
      market_cap: fundamentals.marketCap,
      volume: fundamentals.averageVolume,
    };
  }

  /**
   * Normalize company profile to Asset
   */
  static normalizeProfileToAsset(profile: CompanyProfile, ticker: string, price: number): Asset {
    return {
      ticker,
      name: profile.name,
      sector: profile.sector,
      price,
      change: 0, // Will be updated from market data
      beta: 0, // Will be updated from fundamentals
      pe_ratio: 0, // Will be updated from fundamentals
      dividend_yield: 0, // Will be updated from fundamentals
      market_cap: profile.marketCap,
      volume: 0, // Will be updated from market data
    };
  }

  /**
   * Normalize news item to internal format
   */
  static normalizeNewsItem(providerNews: any): NewsItem {
    return {
      id: providerNews.id || `news-${Date.now()}`,
      title: providerNews.title || '',
      description: providerNews.description || providerNews.summary || '',
      url: providerNews.url || providerNews.link || '',
      source: providerNews.source || 'Unknown',
      publishedAt: new Date(providerNews.publishedAt || providerNews.date || providerNews.timestamp),
      ticker: providerNews.ticker || providerNews.symbol,
      sentiment: providerNews.sentiment || 'neutral',
      relevanceScore: providerNews.relevanceScore || providerNews.relevance || 0.5,
    };
  }

  /**
   * Normalize company fundamentals to internal model
   */
  static normalizeCompanyFundamentals(providerFundamentals: any): CompanyFundamentals {
    return {
      ticker: providerFundamentals.ticker || '',
      marketCap: providerFundamentals.marketCap || 0,
      peRatio: providerFundamentals.peRatio || 0,
      pbRatio: providerFundamentals.pbRatio || 0,
      psRatio: providerFundamentals.psRatio || 0,
      evEbitda: providerFundamentals.evEbitda || 0,
      dividendYield: providerFundamentals.dividendYield || 0,
      dividendPerShare: providerFundamentals.dividendPerShare || 0,
      payoutRatio: providerFundamentals.payoutRatio || 0,
      profitMargin: providerFundamentals.profitMargin || 0,
      operatingMargin: providerFundamentals.operatingMargin || 0,
      returnOnEquity: providerFundamentals.returnOnEquity || 0,
      returnOnAssets: providerFundamentals.returnOnAssets || 0,
      debtToEquity: providerFundamentals.debtToEquity || 0,
      currentRatio: providerFundamentals.currentRatio || 0,
      quickRatio: providerFundamentals.quickRatio || 0,
      interestCoverage: providerFundamentals.interestCoverage || 0,
      revenueGrowth: providerFundamentals.revenueGrowth || 0,
      earningsGrowth: providerFundamentals.earningsGrowth || 0,
      fiftyTwoWeekHigh: providerFundamentals.fiftyTwoWeekHigh || 0,
      fiftyTwoWeekLow: providerFundamentals.fiftyTwoWeekLow || 0,
      beta: providerFundamentals.beta || 1,
      averageVolume: providerFundamentals.averageVolume || 0,
      timestamp: providerFundamentals.timestamp || new Date(),
    };
  }

  /**
   * Normalize company profile to internal model
   */
  static normalizeCompanyProfile(providerProfile: any): CompanyProfile {
    return {
      ticker: providerProfile.ticker || '',
      name: providerProfile.name || '',
      sector: providerProfile.sector || 'Other',
      industry: providerProfile.industry || '',
      country: providerProfile.country || 'US',
      currency: providerProfile.currency || 'USD',
      description: providerProfile.description || '',
      website: providerProfile.website || '',
      employees: providerProfile.employees || 0,
      founded: providerProfile.founded || '',
      marketCap: providerProfile.marketCap || 0,
      timestamp: providerProfile.timestamp || new Date(),
    };
  }

  /**
   * Normalize news sentiment to internal format
   */
  static normalizeNewsSentiment(providerSentiment: any): NewsSentiment {
    return {
      ticker: providerSentiment.ticker || '',
      overall: providerSentiment.overall || 'neutral',
      score: providerSentiment.score || 0,
      articleCount: providerSentiment.articleCount || 0,
      positiveCount: providerSentiment.positiveCount || 0,
      negativeCount: providerSentiment.negativeCount || 0,
      neutralCount: providerSentiment.neutralCount || 0,
      averageScore: providerSentiment.averageScore || 0,
      timestamp: providerSentiment.timestamp || new Date(),
    };
  }

  /**
   * Batch normalize multiple stock snapshots
   */
  static normalizeStockSnapshots(providerSnapshots: any[]): StockSnapshot[] {
    return providerSnapshots.map(s => this.normalizeStockSnapshot(s));
  }

  /**
   * Batch normalize multiple economic events
   */
  static normalizeEconomicEvents(providerEvents: any[]): EconomicEvent[] {
    return providerEvents.map(e => this.normalizeEconomicEvent(e));
  }

  /**
   * Batch normalize multiple earnings events
   */
  static normalizeEarningsEvents(providerEvents: any[]): EarningsEvent[] {
    return providerEvents.map(e => this.normalizeEarningsEvent(e));
  }

  /**
   * Batch normalize multiple news items
   */
  static normalizeNewsItems(providerNews: any[]): NewsItem[] {
    return providerNews.map(n => this.normalizeNewsItem(n));
  }
}
