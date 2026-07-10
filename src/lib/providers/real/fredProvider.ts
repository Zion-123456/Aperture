import { EconomicCalendarProvider } from '../interfaces';
import { EconomicEvent, EconomicEventType } from '@/types/intelligence';
import { RetryService } from '../retry/retryService';
import { CacheService } from '../cache/cacheService';

/**
 * FRED (Federal Reserve Economic Data) Provider
 * Fetches macroeconomic indicators via St. Louis Fed FRED API
 * Environment variable: FRED_API_KEY
 * Rate limit (free tier): 120 calls/minute
 */
export class FredProvider implements EconomicCalendarProvider {
  private readonly baseUrl = 'https://api.stlouisfed.org/fred';
  private readonly apiKey: string;

  // FRED series IDs mapped to our EconomicEventType
  private readonly seriesMap: Record<string, { eventType: EconomicEventType; title: string; description: string; impact: 'high' | 'medium' | 'low' }> = {
    'FEDFUNDS': {
      eventType: EconomicEventType.INTEREST_RATE,
      title: 'Federal Funds Effective Rate',
      description: 'The effective federal funds rate from the Federal Reserve',
      impact: 'high',
    },
    'CPIAUCSL': {
      eventType: EconomicEventType.INFLATION_CPI,
      title: 'Consumer Price Index (CPI)',
      description: 'Consumer Price Index for All Urban Consumers from Bureau of Labor Statistics',
      impact: 'high',
    },
    'GDP': {
      eventType: EconomicEventType.GDP,
      title: 'Gross Domestic Product',
      description: 'Real Gross Domestic Product from Bureau of Economic Analysis',
      impact: 'high',
    },
    'UNRATE': {
      eventType: EconomicEventType.UNEMPLOYMENT,
      title: 'Unemployment Rate',
      description: 'Civilian Unemployment Rate from Bureau of Labor Statistics',
      impact: 'high',
    },
    'RSXFS': {
      eventType: EconomicEventType.RETAIL_SALES,
      title: 'Retail Sales',
      description: 'Advance Retail Sales from U.S. Census Bureau',
      impact: 'medium',
    },
    'UMCSENT': {
      eventType: EconomicEventType.CONSUMER_CONFIDENCE,
      title: 'University of Michigan Consumer Sentiment',
      description: 'University of Michigan Consumer Sentiment Index',
      impact: 'medium',
    },
    'INDPRO': {
      eventType: EconomicEventType.INDUSTRIAL_PRODUCTION,
      title: 'Industrial Production',
      description: 'Industrial Production Index from Federal Reserve',
      impact: 'medium',
    },
    'HOUST': {
      eventType: EconomicEventType.HOUSING_STARTS,
      title: 'Housing Starts',
      description: 'Housing Starts from U.S. Census Bureau',
      impact: 'medium',
    },
    'BOPGSTB': {
      eventType: EconomicEventType.TRADE_BALANCE,
      title: 'Trade Balance',
      description: 'Trade Balance from Bureau of Economic Analysis',
      impact: 'medium',
    },
    'PCECC96': {
      eventType: EconomicEventType.CONSUMER_CONFIDENCE,
      title: 'Personal Consumption Expenditures',
      description: 'Real Personal Consumption Expenditures from Bureau of Economic Analysis',
      impact: 'medium',
    },
  };

  constructor() {
    this.apiKey = process.env.FRED_API_KEY || '';
  }

  async getEconomicEvents(startDate: Date, endDate: Date): Promise<EconomicEvent[]> {
    if (!this.apiKey) return [];

    const events: EconomicEvent[] = [];
    const seriesIds = Object.keys(this.seriesMap);

    for (const seriesId of seriesIds) {
      try {
        const data = await RetryService.executeWithRetryAndRateLimit(
          () => this.fetchSeriesObservations(seriesId, startDate, endDate),
          { maxRetries: 3, initialDelay: 1000 },
          { maxRequestsPerMinute: 100 }
        );

        if (data) {
          events.push(data);
        }
      } catch (error) {
        console.warn(`[FRED] Failed to fetch series ${seriesId}:`, error);
      }
    }

    return events;
  }

  async getEconomicIndicator(indicator: string): Promise<EconomicEvent | null> {
    if (!this.apiKey) return null;

    // Try to find the series by the indicator name in our seriesMap keys
    const seriesKey = Object.keys(this.seriesMap).find(
      key => key.toLowerCase() === indicator.toLowerCase()
    );

    if (!seriesKey) return null;

    try {
      return await RetryService.executeWithRetryAndRateLimit(
        () => this.fetchSeriesObservations(seriesKey, new Date(Date.now() - 365 * 24 * 60 * 60 * 1000), new Date()),
        { maxRetries: 3 },
        { maxRequestsPerMinute: 100 }
      );
    } catch (error) {
      console.warn(`[FRED] Failed to fetch indicator ${indicator}:`, error);
      return null;
    }
  }

  async isAvailable(): Promise<boolean> {
    return !!this.apiKey;
  }

  /**
   * Fetch additional economic events from released reports
   * Uses FRED's release calendar to find scheduled economic data releases
   */
  async getEconomicCalendar(startDate: Date, endDate: Date): Promise<EconomicEvent[]> {
    if (!this.apiKey) return [];

    try {
      return await RetryService.executeWithRetryAndRateLimit(
        () => this.fetchReleaseCalendar(startDate, endDate),
        { maxRetries: 2 },
        { maxRequestsPerMinute: 100 }
      );
    } catch (error) {
      console.warn('[FRED] Failed to fetch economic calendar:', error);
      return [];
    }
  }

  private async fetchSeriesObservations(
    seriesId: string,
    startDate: Date,
    endDate: Date
  ): Promise<EconomicEvent | null> {
    const cacheKey = `fred:series:${seriesId}:${startDate.toISOString().split('T')[0]}:${endDate.toISOString().split('T')[0]}`;

    return CacheService.getOrSet(cacheKey, async () => {
      const from = startDate.toISOString().split('T')[0];
      const to = endDate.toISOString().split('T')[0];

      const url = `${this.baseUrl}/series/observations?series_id=${seriesId}&api_key=${this.apiKey}&file_type=json&observation_start=${from}&observation_end=${to}&sort_order=desc&limit=5`;

      const res = await fetch(url);
      if (!res.ok) return null;

      const raw = await res.json();
      const observations = raw.observations;
      if (!Array.isArray(observations) || observations.length === 0) return null;

      // Get the config for this series
      const config = this.seriesMap[seriesId];

      // Get the latest observation value
      const latestObs = observations[0];
      const previousObs = observations.length > 1 ? observations[1] : null;

      const actualValue = parseFloat(latestObs.value) || 0;
      const previousValue = previousObs ? parseFloat(previousObs.value) || 0 : actualValue;

      // Calculate surprise metric based on moving average of previous values
      const recentValues = observations
        .slice(0, 5)
        .map((o: any) => parseFloat(o.value))
        .filter((v: number) => !isNaN(v));

      const avgRecent = recentValues.length > 0
        ? recentValues.reduce((s: number, v: number) => s + v, 0) / recentValues.length
        : actualValue;

      const surprise = avgRecent !== 0
        ? ((actualValue - avgRecent) / Math.abs(avgRecent)) * 100
        : 0;

      let sentiment: 'positive' | 'negative' | 'neutral' = 'neutral';

      // Determine sentiment based on event type
      if (config.eventType === EconomicEventType.INFLATION_CPI) {
        sentiment = actualValue <= previousValue ? 'positive' : 'negative';
      } else if (config.eventType === EconomicEventType.UNEMPLOYMENT) {
        sentiment = actualValue <= previousValue ? 'positive' : 'negative';
      } else if (config.eventType === EconomicEventType.GDP) {
        sentiment = actualValue >= previousValue ? 'positive' : 'negative';
      } else if (config.eventType === EconomicEventType.INTEREST_RATE) {
        sentiment = actualValue <= previousValue ? 'positive' : 'negative';
      } else if (config.eventType === EconomicEventType.CONSUMER_CONFIDENCE) {
        sentiment = actualValue >= previousValue ? 'positive' : 'negative';
      }

      return {
        id: `fred-${seriesId}-${latestObs.date || Date.now()}`,
        eventType: config.eventType,
        title: config.title,
        description: config.description,
        country: 'United States',
        eventDate: new Date(latestObs.date),
        actualValue,
        forecastValue: avgRecent,
        previousValue,
        surprise: Math.round(surprise * 100) / 100,
        impact: config.impact,
        sentiment,
        source: 'Federal Reserve Economic Data (FRED)',
        url: `https://fred.stlouisfed.org/series/${seriesId}`,
      };
    }, 3600000); // Cache for 1 hour
  }

  private async fetchReleaseCalendar(startDate: Date, endDate: Date): Promise<EconomicEvent[]> {
    const from = startDate.toISOString().split('T')[0];
    const to = endDate.toISOString().split('T')[0];

    const cacheKey = `fred:releases:${from}:${to}`;

    return CacheService.getOrSet(cacheKey, async () => {
      // First fetch release IDs for economic releases
      const releaseUrl = `${this.baseUrl}/releases?api_key=${this.apiKey}&file_type=json&realtime_start=${from}&realtime_end=${to}&limit=50`;
      const res = await fetch(releaseUrl);
      if (!res.ok) return [];

      const raw = await res.json();
      const releases = raw.releases;
      if (!Array.isArray(releases)) return [];

      // Filter for economic releases that match our event types
      const economicReleaseIds = releases
        .filter((r: any) => {
          const name = (r.name || '').toLowerCase();
          return (
            name.includes('consumer price') ||
            name.includes('gdp') ||
            name.includes('employment') ||
            name.includes('retail') ||
            name.includes('industrial') ||
            name.includes('housing') ||
            name.includes('trade') ||
            name.includes('sentiment') ||
            name.includes('federal funds')
          );
        })
        .map((r: any) => r.id)
        .slice(0, 10); // Limit to 10 release IDs

      // Fetch release dates for each filtered release
      const allDates: EconomicEvent[] = [];
      for (const releaseId of economicReleaseIds) {
        try {
          const datesUrl = `${this.baseUrl}/release/dates?api_key=${this.apiKey}&file_type=json&release_id=${releaseId}&include_release_dates_with_no_data=false&realtime_start=${from}&realtime_end=${to}&limit=10`;
          const datesRes = await fetch(datesUrl);
          if (!datesRes.ok) continue;

          const datesRaw = await datesRes.json();
          const releaseDates = datesRaw.release_dates;
          if (!Array.isArray(releaseDates)) continue;

          const releaseInfo = releases.find((r: any) => r.id === releaseId);

          releaseDates.forEach((rd: any) => {
            const eventDate = new Date(rd.date);
            if (eventDate >= startDate && eventDate <= endDate) {
              allDates.push({
                id: `fred-release-${releaseId}-${rd.date}`,
                eventType: this.guessEventType(releaseInfo?.name || ''),
                title: releaseInfo?.name || 'Economic Release',
                description: `Scheduled release of ${releaseInfo?.name || 'economic data'} from FRED`,
                country: 'United States',
                eventDate,
                actualValue: 0,
                forecastValue: 0,
                previousValue: 0,
                surprise: 0,
                impact: this.guessImpact(releaseInfo?.name || ''),
                sentiment: 'neutral',
                source: 'Federal Reserve Economic Data (FRED)',
                url: releaseInfo?.link ? `https://fred.stlouisfed.org${releaseInfo.link}` : undefined,
              });
            }
          });
        } catch {
          // Continue with other releases
        }
      }

      return allDates;
    }, 3600000); // Cache for 1 hour
  }

  private guessEventType(name: string): EconomicEventType {
    const lower = name.toLowerCase();
    if (lower.includes('consumer price') || lower.includes('cpi') || lower.includes('inflation')) {
      return EconomicEventType.INFLATION_CPI;
    }
    if (lower.includes('gdp') || lower.includes('gross domestic')) {
      return EconomicEventType.GDP;
    }
    if (lower.includes('employment') || lower.includes('unemployment') || lower.includes('labor') || lower.includes('jobs')) {
      return EconomicEventType.UNEMPLOYMENT;
    }
    if (lower.includes('retail') || lower.includes('sales')) {
      return EconomicEventType.RETAIL_SALES;
    }
    if (lower.includes('industrial') || lower.includes('production') || lower.includes('manufacturing')) {
      return EconomicEventType.INDUSTRIAL_PRODUCTION;
    }
    if (lower.includes('housing') || lower.includes('home')) {
      return EconomicEventType.HOUSING_STARTS;
    }
    if (lower.includes('trade') || lower.includes('balance')) {
      return EconomicEventType.TRADE_BALANCE;
    }
    if (lower.includes('sentiment') || lower.includes('confidence') || lower.includes('consumption')) {
      return EconomicEventType.CONSUMER_CONFIDENCE;
    }
    if (lower.includes('federal funds') || lower.includes('interest') || lower.includes('rate')) {
      return EconomicEventType.INTEREST_RATE;
    }
    return EconomicEventType.INTEREST_RATE;
  }

  private guessImpact(name: string): 'high' | 'medium' | 'low' {
    const lower = name.toLowerCase();
    if (
      lower.includes('consumer price') ||
      lower.includes('cpi') ||
      lower.includes('gdp') ||
      lower.includes('employment') ||
      lower.includes('federal funds') ||
      lower.includes('interest rate')
    ) {
      return 'high';
    }
    if (
      lower.includes('retail') ||
      lower.includes('industrial') ||
      lower.includes('housing') ||
      lower.includes('sentiment') ||
      lower.includes('trade')
    ) {
      return 'medium';
    }
    return 'low';
  }
}
