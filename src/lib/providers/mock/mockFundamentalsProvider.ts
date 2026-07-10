import {
  FundamentalsProvider,
  CompanyFundamentals,
  CompanyProfile,
  FinancialStatements,
  KeyRatios,
} from '../interfaces';

/**
 * Mock Fundamentals Provider
 * Returns simulated company fundamental data for development and testing
 */
export class MockFundamentalsProvider implements FundamentalsProvider {
  async getCompanyFundamentals(ticker: string): Promise<CompanyFundamentals | null> {
    const basePrice = 100 + Math.random() * 200;
    
    return {
      ticker: ticker.toUpperCase(),
      marketCap: basePrice * 1000000000,
      peRatio: 15 + Math.random() * 30,
      pbRatio: 1.5 + Math.random() * 4,
      psRatio: 2 + Math.random() * 6,
      evEbitda: 8 + Math.random() * 20,
      dividendYield: Math.random() * 4,
      dividendPerShare: basePrice * (Math.random() * 0.03),
      payoutRatio: Math.random() * 60,
      profitMargin: 5 + Math.random() * 25,
      operatingMargin: 10 + Math.random() * 20,
      returnOnEquity: 8 + Math.random() * 25,
      returnOnAssets: 4 + Math.random() * 15,
      debtToEquity: 0.3 + Math.random() * 2,
      currentRatio: 0.8 + Math.random() * 2.5,
      quickRatio: 0.4 + Math.random() * 2,
      interestCoverage: 3 + Math.random() * 15,
      revenueGrowth: -5 + Math.random() * 30,
      earningsGrowth: -10 + Math.random() * 35,
      fiftyTwoWeekHigh: basePrice * 1.25,
      fiftyTwoWeekLow: basePrice * 0.75,
      beta: 0.5 + Math.random() * 1.5,
      averageVolume: Math.floor(Math.random() * 30000000) + 500000,
      timestamp: new Date(),
    };
  }

  async getCompanyProfile(ticker: string): Promise<CompanyProfile | null> {
    const profiles: Record<string, CompanyProfile> = {
      'AAPL': {
        ticker: 'AAPL',
        name: 'Apple Inc.',
        sector: 'Technology',
        industry: 'Consumer Electronics',
        country: 'United States',
        currency: 'USD',
        description: 'Apple Inc. designs, manufactures, and markets smartphones, personal computers, tablets, wearables, and accessories worldwide.',
        website: 'https://www.apple.com',
        employees: 164000,
        founded: '1976',
        marketCap: 2800000000000,
        timestamp: new Date(),
      },
      'MSFT': {
        ticker: 'MSFT',
        name: 'Microsoft Corporation',
        sector: 'Technology',
        industry: 'Software',
        country: 'United States',
        currency: 'USD',
        description: 'Microsoft Corporation develops, licenses, and supports software, services, devices, and solutions worldwide.',
        website: 'https://www.microsoft.com',
        employees: 221000,
        founded: '1975',
        marketCap: 2800000000000,
        timestamp: new Date(),
      },
    };

    return profiles[ticker.toUpperCase()] || {
      ticker: ticker.toUpperCase(),
      name: `${ticker} Corporation`,
      sector: 'Technology',
      industry: 'Software',
      country: 'United States',
      currency: 'USD',
        description: `${ticker} Corporation is a leading company in the technology sector.`,
      website: `https://www.${ticker.toLowerCase()}.com`,
      employees: Math.floor(Math.random() * 100000) + 10000,
      founded: '2000',
      marketCap: Math.random() * 1000000000000,
      timestamp: new Date(),
    };
  }

  async getFinancialStatements(ticker: string): Promise<FinancialStatements | null> {
    const baseRevenue = 10000000000 + Math.random() * 50000000000;
    
    return {
      ticker: ticker.toUpperCase(),
      incomeStatement: {
        revenue: baseRevenue,
        grossProfit: baseRevenue * (0.4 + Math.random() * 0.3),
        operatingIncome: baseRevenue * (0.15 + Math.random() * 0.2),
        netIncome: baseRevenue * (0.1 + Math.random() * 0.15),
        ebitda: baseRevenue * (0.2 + Math.random() * 0.15),
        period: '2023',
      },
      balanceSheet: {
        totalAssets: baseRevenue * (2 + Math.random() * 2),
        totalLiabilities: baseRevenue * (0.8 + Math.random() * 0.8),
        shareholdersEquity: baseRevenue * (1 + Math.random() * 1.5),
        cashAndEquivalents: baseRevenue * (0.1 + Math.random() * 0.3),
        totalDebt: baseRevenue * (0.3 + Math.random() * 0.5),
        period: '2023',
      },
      cashFlow: {
        operatingCashFlow: baseRevenue * (0.1 + Math.random() * 0.15),
        investingCashFlow: -baseRevenue * (0.05 + Math.random() * 0.1),
        financingCashFlow: -baseRevenue * (0.05 + Math.random() * 0.1),
        freeCashFlow: baseRevenue * (0.08 + Math.random() * 0.12),
        period: '2023',
      },
      timestamp: new Date(),
    };
  }

  async getKeyRatios(ticker: string): Promise<KeyRatios | null> {
    return {
      ticker: ticker.toUpperCase(),
      valuationRatios: {
        peRatio: 15 + Math.random() * 30,
        pbRatio: 1.5 + Math.random() * 4,
        psRatio: 2 + Math.random() * 6,
        evEbitda: 8 + Math.random() * 20,
        pegRatio: 1 + Math.random() * 3,
      },
      profitabilityRatios: {
        profitMargin: 5 + Math.random() * 25,
        operatingMargin: 10 + Math.random() * 20,
        returnOnEquity: 8 + Math.random() * 25,
        returnOnAssets: 4 + Math.random() * 15,
      },
      liquidityRatios: {
        currentRatio: 0.8 + Math.random() * 2.5,
        quickRatio: 0.4 + Math.random() * 2,
        cashRatio: 0.2 + Math.random() * 1,
      },
      leverageRatios: {
        debtToEquity: 0.3 + Math.random() * 2,
        debtToAssets: 0.2 + Math.random() * 0.6,
        interestCoverage: 3 + Math.random() * 15,
      },
      efficiencyRatios: {
        assetTurnover: 0.5 + Math.random() * 1.5,
        inventoryTurnover: 3 + Math.random() * 10,
        receivablesTurnover: 4 + Math.random() * 12,
      },
      timestamp: new Date(),
    };
  }

  async isAvailable(): Promise<boolean> {
    return true;
  }
}
