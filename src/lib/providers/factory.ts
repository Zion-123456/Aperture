import { MarketDataProvider, NewsProvider, FundamentalsProvider, EconomicCalendarProvider, EarningsProvider, IDataProviderResolver } from './interfaces';

import { MockMarketDataProvider } from './mock/mockMarketDataProvider';
import { MockNewsProvider } from './mock/mockNewsProvider';
import { MockFundamentalsProvider } from './mock/mockFundamentalsProvider';
import { MockEconomicCalendarProvider } from './mock/mockEconomicCalendarProvider';
import { MockEarningsProvider } from './mock/mockEarningsProvider';

import { AlphaVantageProvider } from './real/alphaVantageProvider';
import { FinnhubProvider } from './real/finnhubProvider';
import { FMPProvider } from './real/fmpProvider';
import { FredProvider } from './real/fredProvider';

type ProviderLookup = {
  marketData: MarketDataProvider | null;
  news: NewsProvider | null;
  fundamentals: FundamentalsProvider | null;
  economicCalendar: EconomicCalendarProvider | null;
  earnings: EarningsProvider | null;
};

const DEFAULT_PROVIDERS: ProviderLookup = {
  marketData: null,
  news: null,
  fundamentals: null,
  economicCalendar: null,
  earnings: null,
};

export class ProviderFactory implements IDataProviderResolver {
  private static instance: ProviderFactory | null = null;
  private readonly providers: ProviderLookup = { ...DEFAULT_PROVIDERS };

  private constructor() {}

  static getInstance(): ProviderFactory {
    if (!this.instance) {
      this.instance = new ProviderFactory();
    }
    return this.instance;
  }

  static create(): ProviderFactory {
    return new ProviderFactory();
  }

  static resetInstance(factory?: ProviderFactory): void {
    ProviderFactory.instance = factory ?? null;
  }

  registerMarketDataProvider(provider: MarketDataProvider): void {
    this.providers.marketData = provider;
  }

  registerNewsProvider(provider: NewsProvider): void {
    this.providers.news = provider;
  }

  registerFundamentalsProvider(provider: FundamentalsProvider): void {
    this.providers.fundamentals = provider;
  }

  registerEconomicCalendarProvider(provider: EconomicCalendarProvider): void {
    this.providers.economicCalendar = provider;
  }

  registerEarningsProvider(provider: EarningsProvider): void {
    this.providers.earnings = provider;
  }

  reset(): void {
    this.providers.marketData = null;
    this.providers.news = null;
    this.providers.fundamentals = null;
    this.providers.economicCalendar = null;
    this.providers.earnings = null;
  }

  async getMarketDataProvider(): Promise<MarketDataProvider> {
    if (!this.providers.marketData) {
      this.providers.marketData = await this.resolveMarketDataProvider();
    }
    return this.providers.marketData;
  }

  async getNewsProvider(): Promise<NewsProvider> {
    if (!this.providers.news) {
      this.providers.news = await this.resolveNewsProvider();
    }
    return this.providers.news;
  }

  async getFundamentalsProvider(): Promise<FundamentalsProvider> {
    if (!this.providers.fundamentals) {
      this.providers.fundamentals = await this.resolveFundamentalsProvider();
    }
    return this.providers.fundamentals;
  }

  async getEconomicCalendarProvider(): Promise<EconomicCalendarProvider> {
    if (!this.providers.economicCalendar) {
      this.providers.economicCalendar = await this.resolveEconomicCalendarProvider();
    }
    return this.providers.economicCalendar;
  }

  async getEarningsProvider(): Promise<EarningsProvider> {
    if (!this.providers.earnings) {
      this.providers.earnings = await this.resolveEarningsProvider();
    }
    return this.providers.earnings;
  }

  private async resolveMarketDataProvider(): Promise<MarketDataProvider> {
    const configured = process.env.MARKET_DATA_PROVIDER?.toLowerCase() || 'mock';

    switch (configured) {
      case 'alpha_vantage': {
        const p = new AlphaVantageProvider();
        if (await p.isAvailable()) return p;
        console.warn('[ProviderFactory] ALPHA_VANTAGE_API_KEY not set, falling back to mock');
        return new MockMarketDataProvider();
      }
      case 'finnhub': {
        const p = new FinnhubProvider();
        if (await p.isAvailable()) return p;
        console.warn('[ProviderFactory] FINNHUB_API_KEY not set, falling back to mock');
        return new MockMarketDataProvider();
      }
      case 'fmp': {
        const p = new FMPProvider();
        if (await p.isAvailable()) return p;
        console.warn('[ProviderFactory] FMP_API_KEY not set, falling back to mock');
        return new MockMarketDataProvider();
      }
      default:
        return new MockMarketDataProvider();
    }
  }

  private async resolveNewsProvider(): Promise<NewsProvider> {
    const configured = process.env.NEWS_PROVIDER?.toLowerCase() || 'mock';

    switch (configured) {
      case 'finnhub': {
        const p = new FinnhubProvider();
        if (await p.isAvailable()) return p;
        console.warn('[ProviderFactory] FINNHUB_API_KEY not set, falling back to mock');
        return new MockNewsProvider();
      }
      default:
        return new MockNewsProvider();
    }
  }

  private async resolveFundamentalsProvider(): Promise<FundamentalsProvider> {
    const configured = process.env.FUNDAMENTALS_PROVIDER?.toLowerCase() || 'mock';

    switch (configured) {
      case 'fmp': {
        const p = new FMPProvider();
        if (await p.isAvailable()) return p;
        console.warn('[ProviderFactory] FMP_API_KEY not set, falling back to mock');
        return new MockFundamentalsProvider();
      }
      default:
        return new MockFundamentalsProvider();
    }
  }

  private async resolveEconomicCalendarProvider(): Promise<EconomicCalendarProvider> {
    const configured = process.env.ECONOMIC_CALENDAR_PROVIDER?.toLowerCase() || 'mock';

    switch (configured) {
      case 'fred': {
        const p = new FredProvider();
        if (await p.isAvailable()) return p;
        console.warn('[ProviderFactory] FRED_API_KEY not set, falling back to mock');
        return new MockEconomicCalendarProvider();
      }
      default:
        return new MockEconomicCalendarProvider();
    }
  }

  private async resolveEarningsProvider(): Promise<EarningsProvider> {
    const configured = process.env.EARNINGS_PROVIDER?.toLowerCase() || 'mock';

    switch (configured) {
      case 'finnhub': {
        const p = new FinnhubProvider();
        if (await p.isAvailable()) return p;
        console.warn('[ProviderFactory] FINNHUB_API_KEY not set, falling back to mock');
        return new MockEarningsProvider();
      }
      case 'fmp': {
        const p = new FMPProvider();
        if (await p.isAvailable()) return p;
        console.warn('[ProviderFactory] FMP_API_KEY not set, falling back to mock');
        return new MockEarningsProvider();
      }
      default:
        return new MockEarningsProvider();
    }
  }
}
