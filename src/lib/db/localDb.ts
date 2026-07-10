import fs from 'fs';
import path from 'path';
import {
  UserProfile,
  Asset,
  DailyBrief,
  LensOutput,
  Recommendation,
  AuditLog,
  Feedback,
  Notification
} from '@/types/database';

const DB_FILE = path.join(process.cwd(), 'src/lib/db/local_store.json');

interface Schema {
  profiles: { [userId: string]: UserProfile };
  assets: Asset[];
  dailyBriefs: DailyBrief[];
  lensOutputs: LensOutput[];
  recommendations: Recommendation[];
  auditLogs: AuditLog[];
  feedback: Feedback[];
  notifications: Notification[];
}

const initialAssets: Asset[] = [
  { ticker: 'AAPL', name: 'Apple Inc.', sector: 'Technology', price: 189.84, change: 1.2, raw_signals: 'Strong iPhone sales in premium segments; steady service revenue growth.' },
  { ticker: 'TSLA', name: 'Tesla Inc.', sector: 'Automotive', price: 175.34, change: -2.4, raw_signals: 'EV price reductions hitting margins; Autopilot regulatory scrutiny.' },
  { ticker: 'NVDA', name: 'NVIDIA Corp.', sector: 'Semiconductors', price: 875.12, change: 4.8, raw_signals: 'AI GPU demand continues to outstrip supply; data center revenues hit record highs.' },
  { ticker: 'JMIA', name: 'Jumia Technologies AG', sector: 'E-commerce', price: 5.67, change: 8.5, raw_signals: 'Operating loss narrowing; expansion in secondary cities in Africa.' },
  { ticker: 'MSFT', name: 'Microsoft Corp.', sector: 'Technology', price: 421.90, change: 0.8, raw_signals: 'Azure growth solid; Copilot integration driving commercial software renewals.' },
  { ticker: 'MTNOY', name: 'MTN Group Ltd.', sector: 'Telecoms', price: 4.85, change: -1.5, raw_signals: 'Currency devaluations in Nigeria impact group earnings; strong mobile money growth.' }
];

const initialBriefs: DailyBrief[] = [
  {
    id: 'brief-2026-07-06',
    date: '2026-07-06',
    market_summary: 'Markets closed mixed yesterday. Tech led by NVIDIA surged on strong guidance, while automotive names lagged due to Tesla margin compression. Macro signals indicate sticky inflation but stable consumer spending.',
    top_recommended_action: 'Hold NVDA and buy minor dips in JMIA for growth exposure.',
    rationale: 'NVIDIA displays exceptional momentum and structural AI tailwinds. Jumia shows signs of capital efficiency turning point in emerging market e-commerce.',
    confidence_level: 82,
    risk_flags: ['High valuation multiples in mega-cap tech', 'Forex volatility in sub-Saharan holdings'],
    source_citations: ['Bloomberg Markets', 'Reuters Business', 'SEC Edgar Filings', 'Central Bank Reports'],
    created_at: new Date('2026-07-06T06:00:00.000Z').toISOString()
  },
  {
    id: 'brief-2026-07-07',
    date: '2026-07-07',
    market_summary: 'Pre-market indicators point to a strong opening. Tech futures are rising on chip sector optimism. Emerging market telecoms are experiencing minor sell-offs due to currency headwinds, but mobile money segments show robust growth.',
    top_recommended_action: 'Add AAPL to watchlists for stable cashflow, accumulate JMIA on volume support.',
    rationale: 'Apple offers a defensive value cushion with strong buybacks. Jumia offers high-risk, high-reward growth as logistics costs drop and local mobile money services expand.',
    confidence_level: 85,
    risk_flags: ['Geopolitical chip export limits', 'Consumer demand sensitivity to high interest rates'],
    source_citations: ['Financial Times Daily', 'SEC 10-Q Filings', 'Yahoo Finance API', 'Africa Business Insider'],
    created_at: new Date('2026-07-07T06:00:00.000Z').toISOString()
  }
];

const initialLenses: LensOutput[] = [
  // Lenses for July 7
  {
    id: 'lens-1',
    brief_id: 'brief-2026-07-07',
    lens_id: 'value',
    lens_name: 'Long-term Value Lens',
    analysis_text: 'Apple (AAPL) remains a classic compounding machine. Trading at 26x forward earnings, it is not cheap, but its massive moat (iOS ecosystem lock-in) and high Return on Invested Capital (ROIC) make it a safe anchor. Tesla (TSLA) currently lacks a margin margin of safety as price cuts reveal high sensitivity to unit economics.',
    sentiment: 'neutral'
  },
  {
    id: 'lens-2',
    brief_id: 'brief-2026-07-07',
    lens_id: 'growth',
    lens_name: 'Growth Lens',
    analysis_text: 'NVIDIA (NVDA) shows no signs of slowing down. With a 30% YoY increase in TAM driven by generative AI models, its revenue trajectory justifies its premium. Meanwhile, Jumia (JMIA) is trimming SG&A expenses, showing a clear pathway to profitability. A 5% position here offers massive upside.',
    sentiment: 'bullish'
  },
  {
    id: 'lens-3',
    brief_id: 'brief-2026-07-07',
    lens_id: 'africa',
    lens_name: 'Africa-focused Lens',
    analysis_text: 'MTN Group (MTNOY) is temporarily depressed due to Nigerian Naira devaluations, but its underlying mobile money user base (MoMo) grew 18% YoY. This is a classic local infrastructure play. Jumia (JMIA) is adapting logistics to secondary cities, showing strong localization that global competitors cannot match.',
    sentiment: 'bullish'
  },
  {
    id: 'lens-4',
    brief_id: 'brief-2026-07-07',
    lens_id: 'defensive',
    lens_name: 'Risk-off Lens',
    analysis_text: 'With macro sticky inflation, cash conservation and income yield are priority. Microsoft (MSFT) offers rock-solid enterprise subscription revenue, and Apple (AAPL) represents strong cash reserves. Limit exposure to consumer discretionary and high-multiple growth until rate cuts are confirmed.',
    sentiment: 'neutral'
  },
  {
    id: 'lens-5',
    brief_id: 'brief-2026-07-07',
    lens_id: 'momentum',
    lens_name: 'Momentum Lens',
    analysis_text: 'NVIDIA (NVDA) has breached the 50-day moving average on high volume, signaling strong bullish continuation. Jumia (JMIA) has spiked 8.5% today and is forming a flag pattern, indicating potential breakout. Watch TSLA, which is testing a support level at $170; a breach could lead to capitulation.',
    sentiment: 'bullish'
  }
];

const initialRecommendations: Recommendation[] = [
  { id: 'rec-1', brief_id: 'brief-2026-07-07', asset_id: 'NVDA', asset_name: 'NVIDIA Corp.', action_type: 'buy', rationale: 'Strong volume continuation and secular AI tailwinds.' },
  { id: 'rec-2', brief_id: 'brief-2026-07-07', asset_id: 'JMIA', asset_name: 'Jumia Technologies AG', action_type: 'buy', rationale: 'Narrowing losses and localized logistics improvements.' },
  { id: 'rec-3', brief_id: 'brief-2026-07-07', asset_id: 'AAPL', asset_name: 'Apple Inc.', action_type: 'watch', rationale: 'Excellent balance sheet but awaiting a better valuation entry point.' },
  { id: 'rec-4', brief_id: 'brief-2026-07-07', asset_id: 'TSLA', asset_name: 'Tesla Inc.', action_type: 'avoid', rationale: 'Squeezed profit margins and ongoing Autopilot investigation headwinds.' }
];

const initialAuditLogs: AuditLog[] = [
  {
    id: 'log-1',
    timestamp: '2026-07-07T05:30:00.000Z',
    action: 'Daily Brief Generation Pipeline',
    prompt_version: 'v1.2.3-prod',
    raw_input: JSON.stringify({ tickers: ['AAPL', 'TSLA', 'NVDA', 'JMIA', 'MTNOY'], macroSignals: 'Inflation +3.2%, Fed rate 5.25%' }),
    raw_output: JSON.stringify({ summary: 'Bullish chips, neutral tech, bullish Africa mobile money.', recommendations: ['NVDA: Buy', 'JMIA: Buy', 'AAPL: Watch'] }),
    status: 'success'
  }
];

const initialNotifications: Notification[] = [
  {
    id: 'notif-1',
    user_id: 'demo-user-id',
    title: 'Welcome to Aperture!',
    message: 'Set up your risk profile and watchlist in Onboarding to customize your daily briefing.',
    read_status: false,
    created_at: new Date('2026-07-07T05:00:00.000Z').toISOString()
  },
  {
    id: 'notif-2',
    user_id: 'demo-user-id',
    title: 'Morning Brief Ready',
    message: 'Your personalized investing brief for July 7, 2026 is now available.',
    read_status: false,
    created_at: new Date('2026-07-07T06:05:00.000Z').toISOString()
  }
];

const defaultProfile: UserProfile = {
  user_id: 'demo-user-id',
  name: 'Demo Investor',
  country: 'United States',
  budget_range: '$10,000 - $50,000',
  investment_goals: ['Capital Preservation', 'Long-term Growth'],
  time_horizon: '5 - 10 years',
  risk_tolerance: 'medium',
  preferred_assets: ['Stocks', 'ETFs'],
  watchlist_tickers: ['AAPL', 'NVDA', 'JMIA'],
  portfolio_summary: 'Holding small retail index funds and a long-term position in Apple.',
  updated_at: new Date('2026-07-07T05:05:00.000Z').toISOString()
};

function ensureDb() {
  const dir = path.dirname(DB_FILE);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  if (!fs.existsSync(DB_FILE)) {
    const defaultData: Schema = {
      profiles: { 'demo-user-id': defaultProfile },
      assets: initialAssets,
      dailyBriefs: initialBriefs,
      lensOutputs: initialLenses,
      recommendations: initialRecommendations,
      auditLogs: initialAuditLogs,
      feedback: [],
      notifications: initialNotifications
    };
    fs.writeFileSync(DB_FILE, JSON.stringify(defaultData, null, 2), 'utf-8');
  }
}

function readDb(): Schema {
  ensureDb();
  const data = fs.readFileSync(DB_FILE, 'utf-8');
  return JSON.parse(data) as Schema;
}

function writeDb(data: Schema) {
  ensureDb();
  fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2), 'utf-8');
}

export const localDb = {
  // Profiles
  getProfile: (userId: string): UserProfile | null => {
    const db = readDb();
    return db.profiles[userId] || null;
  },
  saveProfile: (profile: UserProfile): void => {
    const db = readDb();
    db.profiles[profile.user_id] = profile;
    writeDb(db);
  },

  // Assets
  getAssets: (): Asset[] => {
    const db = readDb();
    return db.assets;
  },
  saveAsset: (asset: Asset): void => {
    const db = readDb();
    const idx = db.assets.findIndex(a => a.ticker === asset.ticker);
    if (idx >= 0) db.assets[idx] = asset;
    else db.assets.push(asset);
    writeDb(db);
  },

  // Briefs
  getDailyBriefs: (): DailyBrief[] => {
    const db = readDb();
    return db.dailyBriefs;
  },
  getDailyBrief: (id: string): DailyBrief | null => {
    const db = readDb();
    return db.dailyBriefs.find(b => b.id === id) || null;
  },
  saveDailyBrief: (brief: DailyBrief): void => {
    const db = readDb();
    const idx = db.dailyBriefs.findIndex(b => b.id === brief.id);
    if (idx >= 0) db.dailyBriefs[idx] = brief;
    else db.dailyBriefs.push(brief);
    writeDb(db);
  },

  // Lens Outputs
  getLensOutputs: (briefId: string): LensOutput[] => {
    const db = readDb();
    return db.lensOutputs.filter(l => l.brief_id === briefId);
  },
  saveLensOutputs: (outputs: LensOutput[]): void => {
    const db = readDb();
    // remove existing for these briefs
    const briefIds = new Set(outputs.map(o => o.brief_id));
    db.lensOutputs = db.lensOutputs.filter(l => !briefIds.has(l.brief_id));
    db.lensOutputs.push(...outputs);
    writeDb(db);
  },

  // Recommendations
  getRecommendations: (briefId: string): Recommendation[] => {
    const db = readDb();
    return db.recommendations.filter(r => r.brief_id === briefId);
  },
  saveRecommendations: (recs: Recommendation[]): void => {
    const db = readDb();
    const briefIds = new Set(recs.map(r => r.brief_id));
    db.recommendations = db.recommendations.filter(r => !briefIds.has(r.brief_id));
    db.recommendations.push(...recs);
    writeDb(db);
  },

  // Audit Logs
  getAuditLogs: (): AuditLog[] => {
    const db = readDb();
    return db.auditLogs;
  },
  saveAuditLog: (log: AuditLog): void => {
    const db = readDb();
    db.auditLogs.unshift(log); // newest first
    writeDb(db);
  },
  updateAuditLog: (id: string, updates: Partial<AuditLog>): void => {
    const db = readDb();
    const idx = db.auditLogs.findIndex(l => l.id === id);
    if (idx >= 0) {
      db.auditLogs[idx] = { ...db.auditLogs[idx], ...updates };
      writeDb(db);
    }
  },

  // Feedback
  getFeedback: (): Feedback[] => {
    const db = readDb();
    return db.feedback || [];
  },
  saveFeedback: (fb: Feedback): void => {
    const db = readDb();
    if (!db.feedback) db.feedback = [];
    db.feedback.push(fb);
    writeDb(db);
  },

  // Notifications
  getNotifications: (userId: string): Notification[] => {
    const db = readDb();
    return db.notifications.filter(n => n.user_id === userId);
  },
  addNotification: (n: Notification): void => {
    const db = readDb();
    db.notifications.unshift(n);
    writeDb(db);
  },
  markNotificationRead: (id: string): void => {
    const db = readDb();
    const idx = db.notifications.findIndex(n => n.id === id);
    if (idx >= 0) {
      db.notifications[idx].read_status = true;
      writeDb(db);
    }
  },

  // Watchlist helpers
  getWatchlist: (userId: string): string[] => {
    const profile = localDb.getProfile(userId);
    return profile?.watchlist_tickers || [];
  },
  addToWatchlist: (userId: string, ticker: string): void => {
    const profile = localDb.getProfile(userId);
    if (profile && !profile.watchlist_tickers.includes(ticker)) {
      profile.watchlist_tickers.push(ticker);
      profile.updated_at = new Date().toISOString();
      localDb.saveProfile(profile);
    }
  },
  removeFromWatchlist: (userId: string, ticker: string): void => {
    const profile = localDb.getProfile(userId);
    if (profile) {
      profile.watchlist_tickers = profile.watchlist_tickers.filter(t => t !== ticker);
      profile.updated_at = new Date().toISOString();
      localDb.saveProfile(profile);
    }
  }
};
