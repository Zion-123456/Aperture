import { UserProfile, Asset, PortfolioHolding } from '@/types/database';

/**
 * Seed data for development and testing
 */
export const seedAssets: Asset[] = [
  {
    ticker: 'AAPL',
    name: 'Apple Inc.',
    sector: 'Technology',
    price: 178.50,
    change: 1.25,
    beta: 1.2,
    pe_ratio: 28.5,
    dividend_yield: 0.5,
    market_cap: 2800000000000,
    volume: 50000000,
  },
  {
    ticker: 'MSFT',
    name: 'Microsoft Corporation',
    sector: 'Technology',
    price: 378.90,
    change: 2.10,
    beta: 0.9,
    pe_ratio: 35.2,
    dividend_yield: 0.8,
    market_cap: 2800000000000,
    volume: 22000000,
  },
  {
    ticker: 'GOOGL',
    name: 'Alphabet Inc.',
    sector: 'Technology',
    price: 141.80,
    change: -0.75,
    beta: 1.1,
    pe_ratio: 25.3,
    dividend_yield: 0,
    market_cap: 1780000000000,
    volume: 18000000,
  },
  {
    ticker: 'AMZN',
    name: 'Amazon.com Inc.',
    sector: 'Consumer Cyclical',
    price: 178.25,
    change: 3.50,
    beta: 1.3,
    pe_ratio: 62.1,
    dividend_yield: 0,
    market_cap: 1850000000000,
    volume: 45000000,
  },
  {
    ticker: 'NVDA',
    name: 'NVIDIA Corporation',
    sector: 'Technology',
    price: 875.30,
    change: 15.20,
    beta: 1.7,
    pe_ratio: 110.5,
    dividend_yield: 0.04,
    market_cap: 2200000000000,
    volume: 35000000,
  },
  {
    ticker: 'TSLA',
    name: 'Tesla Inc.',
    sector: 'Consumer Cyclical',
    price: 245.60,
    change: -5.30,
    beta: 2.1,
    pe_ratio: 75.8,
    dividend_yield: 0,
    market_cap: 780000000000,
    volume: 95000000,
  },
  {
    ticker: 'META',
    name: 'Meta Platforms Inc.',
    sector: 'Technology',
    price: 505.75,
    change: 8.40,
    beta: 1.4,
    pe_ratio: 33.2,
    dividend_yield: 0,
    market_cap: 1300000000000,
    volume: 15000000,
  },
  {
    ticker: 'JPM',
    name: 'JPMorgan Chase & Co.',
    sector: 'Financials',
    price: 198.40,
    change: 1.80,
    beta: 1.1,
    pe_ratio: 11.5,
    dividend_yield: 2.4,
    market_cap: 570000000000,
    volume: 8000000,
  },
  {
    ticker: 'JNJ',
    name: 'Johnson & Johnson',
    sector: 'Healthcare',
    price: 156.20,
    change: 0.50,
    beta: 0.6,
    pe_ratio: 15.8,
    dividend_yield: 3.0,
    market_cap: 380000000000,
    volume: 6000000,
  },
  {
    ticker: 'V',
    name: 'Visa Inc.',
    sector: 'Financials',
    price: 279.30,
    change: 2.25,
    beta: 0.95,
    pe_ratio: 30.2,
    dividend_yield: 0.75,
    market_cap: 570000000000,
    volume: 7000000,
  },
];

export const seedUserProfile: UserProfile = {
  user_id: 'demo-user-id',
  name: 'Demo User',
  country: 'United States',
  budget_range: '$50,000 - $100,000',
  investment_goals: ['Long-term growth', 'Retirement planning'],
  time_horizon: '10+ years',
  risk_tolerance: 'medium',
  preferred_assets: ['Technology', 'Healthcare', 'Financials'],
  watchlist_tickers: ['AAPL', 'MSFT', 'NVDA', 'GOOGL'],
  portfolio_summary: 'Growth-focused portfolio with emphasis on technology sector',
  updated_at: new Date().toISOString(),
  cash_allocation: 10,
  currency: 'USD',
  preferred_markets: ['US', 'Developed Markets'],
  preferred_lens: 'balanced',
};

export const seedPortfolioHoldings: PortfolioHolding[] = [
  {
    id: 'holding-1',
    user_id: 'demo-user-id',
    ticker: 'AAPL',
    shares: 50,
    average_cost: 165.00,
    current_price: 178.50,
    market_value: 8925.00,
    sector: 'Technology',
    region: 'US',
    currency: 'USD',
    purchase_date: '2023-01-15',
    last_updated: new Date().toISOString(),
  },
  {
    id: 'holding-2',
    user_id: 'demo-user-id',
    ticker: 'MSFT',
    shares: 25,
    average_cost: 320.00,
    current_price: 378.90,
    market_value: 9472.50,
    sector: 'Technology',
    region: 'US',
    currency: 'USD',
    purchase_date: '2023-03-20',
    last_updated: new Date().toISOString(),
  },
  {
    id: 'holding-3',
    user_id: 'demo-user-id',
    ticker: 'NVDA',
    shares: 10,
    average_cost: 450.00,
    current_price: 875.30,
    market_value: 8753.00,
    sector: 'Technology',
    region: 'US',
    currency: 'USD',
    purchase_date: '2023-06-10',
    last_updated: new Date().toISOString(),
  },
  {
    id: 'holding-4',
    user_id: 'demo-user-id',
    ticker: 'JNJ',
    shares: 30,
    average_cost: 160.00,
    current_price: 156.20,
    market_value: 4686.00,
    sector: 'Healthcare',
    region: 'US',
    currency: 'USD',
    purchase_date: '2023-02-28',
    last_updated: new Date().toISOString(),
  },
];

/**
 * Initialize seed data
 */
export async function initializeSeedData() {
  const repo = (await import('@/lib/db/repo')).default;
  
  // Seed assets
  console.log('Seeding assets...');
  for (const asset of seedAssets) {
    await repo.saveAsset(asset);
  }
  
  // Seed user profile
  console.log('Seeding user profile...');
  await repo.saveProfile(seedUserProfile);
  
  // Seed portfolio holdings
  console.log('Seeding portfolio holdings...');
  // Note: Portfolio holdings would need to be added to repo in production
  // For now, we'll skip this step as the repo doesn't have this method yet
  console.log('Portfolio holdings seeding skipped (method not yet implemented in repo)');
  
  console.log('Seed data initialized successfully');
}
