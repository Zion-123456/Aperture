export interface User {
  id: string;
  email: string;
  created_at: string;
}

export interface UserProfile {
  user_id: string;
  name: string;
  country: string;
  budget_range: string;
  investment_goals: string[];
  time_horizon: string;
  risk_tolerance: 'low' | 'medium' | 'high';
  preferred_assets: string[];
  watchlist_tickers: string[];
  portfolio_summary?: string; // Optional portfolio upload summary
  updated_at: string;
  // Extended fields for intelligence engine
  cash_allocation?: number;
  currency?: string;
  preferred_markets?: string[];
  preferred_lens?: string;
}

export interface Asset {
  ticker: string;
  name: string;
  sector: string;
  price: number;
  change: number; // percentage change, e.g. +1.5
  raw_signals?: string; // JSON or text macro signals
  // Extended fields for intelligence engine
  beta?: number;
  pe_ratio?: number;
  dividend_yield?: number;
  market_cap?: number;
  volume?: number;
}

export interface PortfolioHolding {
  id: string;
  user_id: string;
  ticker: string;
  shares: number;
  average_cost: number;
  current_price: number;
  market_value: number;
  sector: string;
  region: string;
  currency: string;
  purchase_date?: string;
  last_updated: string;
}

export interface DailyBrief {
  id: string;
  date: string; // YYYY-MM-DD
  market_summary: string;
  top_recommended_action: string;
  rationale: string;
  confidence_level: number; // 0 to 100
  risk_flags: string[];
  source_citations: string[];
  created_at: string;
}

export interface LensOutput {
  id: string;
  brief_id: string;
  lens_id: 'value' | 'growth' | 'africa' | 'defensive' | 'momentum';
  lens_name: string;
  analysis_text: string;
  sentiment: 'bullish' | 'bearish' | 'neutral';
}

export interface Recommendation {
  id: string;
  brief_id: string;
  asset_id: string; // Ticker
  asset_name: string;
  action_type: 'buy' | 'watch' | 'avoid' | 'hold' | 'wait';
  rationale: string;
}

export interface AuditLog {
  id: string;
  timestamp: string;
  action: string;
  prompt_version: string;
  raw_input: string; // JSON string
  raw_output: string; // JSON string
  status: 'success' | 'warning' | 'flagged';
  reviewer_notes?: string;
}

export interface Feedback {
  id: string;
  brief_id: string;
  user_id: string;
  useful: boolean;
  comment?: string;
  created_at: string;
}

export interface Notification {
  id: string;
  user_id: string;
  title: string;
  message: string;
  read_status: boolean;
  created_at: string;
}
