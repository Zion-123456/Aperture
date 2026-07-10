import { EconomicCalendarProvider } from '../interfaces';
import { EconomicEvent, EconomicEventType } from '@/types/intelligence';

/**
 * Mock Economic Calendar Provider
 * Returns simulated economic calendar events for development and testing
 */
export class MockEconomicCalendarProvider implements EconomicCalendarProvider {
  private mockEvents: EconomicEvent[] = [
    {
      id: '1',
      eventType: EconomicEventType.INTEREST_RATE,
      eventDate: new Date(Date.now() + 86400000 * 7),
      country: 'United States',
      title: 'Federal Funds Rate Decision',
      description: 'Federal Reserve interest rate decision',
      actualValue: 5.25,
      previousValue: 5.00,
      forecastValue: 5.25,
      surprise: 0,
      impact: 'high',
      sentiment: 'neutral',
      source: 'Federal Reserve',
    },
    {
      id: '2',
      eventType: EconomicEventType.INFLATION_CPI,
      eventDate: new Date(Date.now() + 86400000 * 14),
      country: 'United States',
      title: 'Consumer Price Index (CPI)',
      description: 'Monthly inflation rate',
      actualValue: 3.2,
      previousValue: 3.4,
      forecastValue: 3.3,
      surprise: -3.03,
      impact: 'high',
      sentiment: 'positive',
      source: 'Bureau of Labor Statistics',
    },
    {
      id: '3',
      eventType: EconomicEventType.UNEMPLOYMENT,
      eventDate: new Date(Date.now() + 86400000 * 5),
      country: 'United States',
      title: 'Unemployment Rate',
      description: 'Monthly unemployment rate',
      actualValue: 3.8,
      previousValue: 3.9,
      forecastValue: 3.85,
      surprise: -1.3,
      impact: 'high',
      sentiment: 'positive',
      source: 'Bureau of Labor Statistics',
    },
    {
      id: '4',
      eventType: EconomicEventType.GDP,
      eventDate: new Date(Date.now() + 86400000 * 21),
      country: 'United States',
      title: 'GDP Growth Rate',
      description: 'Quarterly GDP growth',
      actualValue: 2.1,
      previousValue: 2.0,
      forecastValue: 2.2,
      surprise: -4.55,
      impact: 'high',
      sentiment: 'neutral',
      source: 'Bureau of Economic Analysis',
    },
    {
      id: '5',
      eventType: EconomicEventType.INFLATION_CPI,
      eventDate: new Date(Date.now() + 86400000 * 10),
      country: 'Eurozone',
      title: 'HICP Inflation Rate',
      description: 'Eurozone inflation rate',
      actualValue: 4.0,
      previousValue: 4.2,
      forecastValue: 4.1,
      surprise: -2.44,
      impact: 'medium',
      sentiment: 'positive',
      source: 'Eurostat',
    },
  ];

  async getEconomicEvents(startDate: Date, endDate: Date): Promise<EconomicEvent[]> {
    return this.mockEvents.filter(event => {
      const eventDate = new Date(event.eventDate);
      return eventDate >= startDate && eventDate <= endDate;
    });
  }

  async getEconomicIndicator(indicator: string): Promise<EconomicEvent | null> {
    return this.mockEvents.find(e => e.title.includes(indicator)) || null;
  }

  async isAvailable(): Promise<boolean> {
    return true;
  }
}
