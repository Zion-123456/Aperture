import { MarketDataProvider } from '../interfaces';
import { StockSnapshot, MarketSnapshot } from '@/types/intelligence';

/**
 * Mock Market Data Provider
 * Returns simulated market data for development and testing
 */
export class MockMarketDataProvider implements MarketDataProvider {
  private mockPrices: Map<string, number> = new Map([
    ['AAPL', 178.50],
    ['MSFT', 378.90],
    ['GOOGL', 141.80],
    ['AMZN', 178.25],
    ['NVDA', 875.30],
    ['TSLA', 245.60],
    ['META', 505.75],
    ['JPM', 198.40],
    ['JNJ', 156.20],
    ['V', 279.30],
  ]);

  async getStockSnapshot(ticker: string): Promise<StockSnapshot | null> {
    const price = this.mockPrices.get(ticker.toUpperCase()) || 100 + Math.random() * 100;
    const change = (Math.random() - 0.5) * 10;
    
    return {
      ticker: ticker.toUpperCase(),
      name: this.getCompanyName(ticker),
      sector: this.getSector(ticker),
      region: 'US',
      currency: 'USD',
      price,
      change,
      changePercent: (change / price) * 100,
      volume: Math.floor(Math.random() * 50000000) + 1000000,
      marketCap: price * 1000000000,
      peRatio: 20 + Math.random() * 30,
      pbRatio: 2 + Math.random() * 5,
      psRatio: 3 + Math.random() * 7,
      evEbitda: 10 + Math.random() * 20,
      profitMargin: 5 + Math.random() * 20,
      operatingMargin: 10 + Math.random() * 25,
      returnOnEquity: 10 + Math.random() * 25,
      returnOnAssets: 5 + Math.random() * 15,
      debtToEquity: 0.5 + Math.random() * 2,
      currentRatio: 1 + Math.random() * 2,
      quickRatio: 0.5 + Math.random() * 1.5,
      interestCoverage: 5 + Math.random() * 15,
      revenueGrowth: -5 + Math.random() * 25,
      earningsGrowth: -10 + Math.random() * 30,
      fiftyTwoWeekHigh: price * 1.2,
      fiftyTwoWeekLow: price * 0.8,
      beta: 0.5 + Math.random() * 1.5,
      averageVolume: Math.floor(Math.random() * 30000000) + 500000,
      dividendYield: Math.random() * 3,
      dividendPerShare: price * (Math.random() * 0.03),
      payoutRatio: Math.random() * 50,
      timestamp: new Date(),
    };
  }

  async getStockSnapshots(tickers: string[]): Promise<StockSnapshot[]> {
    const snapshots = await Promise.all(
      tickers.map(ticker => this.getStockSnapshot(ticker))
    );
    return snapshots.filter((s: StockSnapshot | null): s is StockSnapshot => s !== null);
  }

  async getMarketSnapshot(): Promise<MarketSnapshot | null> {
    const avgChange = (Math.random() - 0.5) * 2;
    
    return {
      timestamp: new Date(),
      indices: [
        { name: 'S&P 500', value: 4500 + Math.random() * 100, change: avgChange, changePercent: avgChange / 4500 * 100 },
        { name: 'NASDAQ', value: 14000 + Math.random() * 200, change: avgChange * 1.2, changePercent: (avgChange * 1.2) / 14000 * 100 },
        { name: 'DOW', value: 35000 + Math.random() * 300, change: avgChange * 0.8, changePercent: (avgChange * 0.8) / 35000 * 100 },
      ],
      sectors: [
        { name: 'Technology', performance: avgChange * 1.5, volume: 1000000000 },
        { name: 'Healthcare', performance: avgChange * 0.8, volume: 500000000 },
        { name: 'Financials', performance: avgChange * 1.1, volume: 600000000 },
        { name: 'Energy', performance: avgChange * 0.5, volume: 300000000 },
      ],
      volatility: { vix: 15 + Math.random() * 10, historicalVolatility: 12 + Math.random() * 8 },
      sentiment: avgChange > 0 ? 'bullish' : 'bearish',
      summary: `Market sentiment is ${avgChange > 0 ? 'bullish' : 'bearish'} with average change of ${avgChange.toFixed(2)}%.`,
    };
  }

  async getHistoricalPrices(ticker: string, startDate: Date, endDate: Date): Promise<Array<{ date: Date; price: number; volume: number }>> {
    const prices: Array<{ date: Date; price: number; volume: number }> = [];
    const basePrice = this.mockPrices.get(ticker.toUpperCase()) || 100;
    
    let currentDate = new Date(startDate);
    while (currentDate <= endDate) {
      // Skip weekends
      if (currentDate.getDay() !== 0 && currentDate.getDay() !== 6) {
        const price = basePrice * (1 + (Math.random() - 0.5) * 0.1);
        prices.push({
          date: new Date(currentDate),
          price,
          volume: Math.floor(Math.random() * 50000000) + 1000000,
        });
      }
      currentDate.setDate(currentDate.getDate() + 1);
    }
    
    return prices;
  }

  async isAvailable(): Promise<boolean> {
    return true;
  }

  private getCompanyName(ticker: string): string {
    const names: Record<string, string> = {
      'AAPL': 'Apple Inc.',
      'MSFT': 'Microsoft Corporation',
      'GOOGL': 'Alphabet Inc.',
      'AMZN': 'Amazon.com Inc.',
      'NVDA': 'NVIDIA Corporation',
      'TSLA': 'Tesla Inc.',
      'META': 'Meta Platforms Inc.',
      'JPM': 'JPMorgan Chase & Co.',
      'JNJ': 'Johnson & Johnson',
      'V': 'Visa Inc.',
    };
    return names[ticker.toUpperCase()] || `${ticker} Corp`;
  }

  private getSector(ticker: string): string {
    const sectors: Record<string, string> = {
      'AAPL': 'Technology',
      'MSFT': 'Technology',
      'GOOGL': 'Technology',
      'AMZN': 'Consumer Cyclical',
      'NVDA': 'Technology',
      'TSLA': 'Consumer Cyclical',
      'META': 'Technology',
      'JPM': 'Financials',
      'JNJ': 'Healthcare',
      'V': 'Financials',
    };
    return sectors[ticker.toUpperCase()] || 'Other';
  }
}
