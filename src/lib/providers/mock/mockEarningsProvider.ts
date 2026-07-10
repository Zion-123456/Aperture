import { EarningsProvider } from '../interfaces';
import { EarningsEvent } from '@/types/intelligence';

/**
 * Mock Earnings Provider
 * Returns simulated earnings calendar data for development and testing
 */
export class MockEarningsProvider implements EarningsProvider {
  private mockEarnings: EarningsEvent[] = [
    {
      id: '1',
      ticker: 'AAPL',
      name: 'Apple Inc.',
      fiscalQuarter: 'Q4',
      fiscalYear: 2023,
      reportDate: new Date(Date.now() + 86400000 * 3),
      earningsPerShare: 1.46,
      revenue: 119575000000,
      estimatedEPS: 1.39,
      estimatedRevenue: 117000000000,
      epsSurprise: 5.04,
      revenueSurprise: 2.35,
      guidance: 'Positive outlook for Q1 driven by strong iPhone sales',
      keyHighlights: ['Strong iPhone sales', 'Services revenue growth'],
      risks: ['Supply chain constraints', 'Currency headwinds'],
      opportunities: ['New product launches', 'Emerging markets expansion'],
    },
    {
      id: '2',
      ticker: 'MSFT',
      name: 'Microsoft Corporation',
      fiscalQuarter: 'Q4',
      fiscalYear: 2023,
      reportDate: new Date(Date.now() + 86400000 * 5),
      earningsPerShare: 2.69,
      revenue: 56246000000,
      estimatedEPS: 2.56,
      estimatedRevenue: 55000000000,
      epsSurprise: 5.08,
      revenueSurprise: 2.27,
      guidance: 'Cloud growth expected to continue in Q1',
      keyHighlights: ['Azure growth 30%', 'Office 365 adoption'],
      risks: ['Competition in cloud', 'Regulatory scrutiny'],
      opportunities: ['AI integration', 'Enterprise expansion'],
    },
    {
      id: '3',
      ticker: 'GOOGL',
      name: 'Alphabet Inc.',
      fiscalQuarter: 'Q4',
      fiscalYear: 2023,
      reportDate: new Date(Date.now() + 86400000 * 7),
      earningsPerShare: 1.05,
      revenue: 76047000000,
      estimatedEPS: 1.18,
      estimatedRevenue: 71000000000,
      epsSurprise: -11.02,
      revenueSurprise: 7.11,
      guidance: 'AI investments to continue, advertising revenue stabilizing',
      keyHighlights: ['Search revenue stable', 'Cloud growth'],
      risks: ['Ad revenue decline', 'Regulatory fines'],
      opportunities: ['AI products', 'Cloud expansion'],
    },
    {
      id: '4',
      ticker: 'AMZN',
      name: 'Amazon.com Inc.',
      fiscalQuarter: 'Q4',
      fiscalYear: 2023,
      reportDate: new Date(Date.now() + 86400000 * 10),
      earningsPerShare: 0.52,
      revenue: 170000000000,
      estimatedEPS: 0.23,
      estimatedRevenue: 166000000000,
      epsSurprise: 126.09,
      revenueSurprise: 2.41,
      guidance: 'Strong holiday season, AWS growth accelerating',
      keyHighlights: ['Record holiday sales', 'AWS growth 20%'],
      risks: ['Shipping costs', 'Competition'],
      opportunities: ['International expansion', 'New services'],
    },
    {
      id: '5',
      ticker: 'NVDA',
      name: 'NVIDIA Corporation',
      fiscalQuarter: 'Q4',
      fiscalYear: 2023,
      reportDate: new Date(Date.now() + 86400000 * 12),
      earningsPerShare: 4.93,
      revenue: 22103000000,
      estimatedEPS: 3.42,
      estimatedRevenue: 20000000000,
      epsSurprise: 44.15,
      revenueSurprise: 10.52,
      guidance: 'AI chip demand expected to remain strong',
      keyHighlights: ['Data center revenue surge', 'AI chip demand'],
      risks: ['Supply constraints', 'Competition'],
      opportunities: ['New AI products', 'Automotive market'],
    },
  ];

  async getEarningsCalendar(startDate: Date, endDate: Date): Promise<EarningsEvent[]> {
    return this.mockEarnings.filter(event => {
      const eventDate = new Date(event.reportDate);
      return eventDate >= startDate && eventDate <= endDate;
    });
  }

  async getEarningsData(ticker: string): Promise<EarningsEvent | null> {
    return this.mockEarnings.find(e => e.ticker === ticker.toUpperCase()) || null;
  }

  async isAvailable(): Promise<boolean> {
    return true;
  }
}
