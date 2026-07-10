'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { 
  User, 
  MapPin, 
  DollarSign, 
  Target, 
  Clock, 
  Shield, 
  CheckCircle, 
  ArrowRight, 
  ArrowLeft, 
  Eye, 
  Upload,
  TrendingUp,
  TrendingDown,
  Layers,
  Brain,
  Activity
} from 'lucide-react';

// Sample data for the Step 4 value preview
const SAMPLE_BRIEF = {
  date: 'Sample Brief',
  market_summary: 'Markets opened cautiously this morning following mixed signals from the Fed. Technology stocks led modest gains while energy names pulled back. Overall, the mood is watchful — investors are sitting tight ahead of this week\'s inflation data.',
  top_recommended_action: 'Hold your current positions and watch for Thursday\'s CPI report before making any new moves.',
  rationale: 'The market is in a wait-and-see mode. Making big changes before the inflation numbers drop adds unnecessary risk.',
  confidence_level: 78,
};

const SAMPLE_RECOMMENDATIONS = [
  { asset_id: 'AAPL', asset_name: 'Apple Inc.', action_type: 'hold', rationale: 'Trading steadily near its 52-week average. No strong reason to buy or sell right now.' },
  { asset_id: 'NVDA', asset_name: 'NVIDIA Corp.', action_type: 'watch', rationale: 'Strong momentum continues, but up 180% this year — worth watching closely before adding.' },
  { asset_id: 'MSFT', asset_name: 'Microsoft Corp.', action_type: 'buy', rationale: 'Cloud growth remains solid and the valuation looks reasonable relative to earnings.' },
];

const SAMPLE_SENTIMENTS = [
  { lens: 'Long-term Value', sentiment: 'neutral', color: 'bg-slate-900 text-slate-400' },
  { lens: 'Growth', sentiment: 'positive', color: 'bg-emerald-500/10 text-emerald-400' },
  { lens: 'Momentum', sentiment: 'cautious', color: 'bg-amber-500/10 text-amber-400' },
];

export default function OnboardingPage() {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);

  // Form states
  const [name, setName] = useState('');
  const [country, setCountry] = useState('United States');
  const [budgetRange, setBudgetRange] = useState('$10,000 - $50,000');
  const [investmentGoals, setInvestmentGoals] = useState<string[]>([]);
  const [timeHorizon, setTimeHorizon] = useState('5 - 10 years');
  const [riskTolerance, setRiskTolerance] = useState<'low' | 'medium' | 'high'>('medium');
  const [preferredAssets, setPreferredAssets] = useState<string[]>([]);
  const [watchlist, setWatchlist] = useState<string[]>(['AAPL', 'NVDA']);
  const [portfolioText, setPortfolioText] = useState('');

  const goalOptions = [
    'Keep what I have safe',
    'Grow steadily over years',
    'Earn regular income from my investments',
    'Invest in fast-growing regions',
    'Protect my money from rising prices',
  ];

  // Internal mapping to original API values
  const goalApiMap: Record<string, string> = {
    'Keep what I have safe': 'Capital Preservation',
    'Grow steadily over years': 'Long-term Growth',
    'Earn regular income from my investments': 'High Yield / Income',
    'Invest in fast-growing regions': 'Emerging Markets Play',
    'Protect my money from rising prices': 'Inflation Hedge',
  };

  const assetOptions = [
    'US Stocks',
    'African Stocks',
    'ETFs (baskets of stocks)',
    'Bonds & Fixed Income',
    'Commodities (gold, oil…)',
  ];

  // Internal mapping to original API values
  const assetApiMap: Record<string, string> = {
    'US Stocks': 'Stocks (US)',
    'African Stocks': 'Stocks (African emerging)',
    'ETFs (baskets of stocks)': 'ETFs',
    'Bonds & Fixed Income': 'Fixed Income / Bonds',
    'Commodities (gold, oil…)': 'Commodities',
  };

  const tickerOptions = [
    { ticker: 'AAPL', name: 'Apple Inc.' },
    { ticker: 'TSLA', name: 'Tesla Inc.' },
    { ticker: 'NVDA', name: 'NVIDIA Corp.' },
    { ticker: 'JMIA', name: 'Jumia Technologies (Africa E-comm)' },
    { ticker: 'MSFT', name: 'Microsoft Corp.' },
    { ticker: 'MTNOY', name: 'MTN Group (Africa Telecom)' }
  ];

  const riskConfig = {
    low: {
      label: 'Cautious',
      sub: 'Protect first, grow second',
      activeClass: 'bg-emerald-500/10 border-emerald-500 text-emerald-400',
    },
    medium: {
      label: 'Balanced',
      sub: 'Some ups and downs are okay',
      activeClass: 'bg-indigo-500/10 border-indigo-500 text-indigo-300',
    },
    high: {
      label: 'Aggressive',
      sub: 'Big potential, bigger swings',
      activeClass: 'bg-rose-500/10 border-rose-500 text-rose-400',
    },
  };

  const handleGoalToggle = (goal: string) => {
    if (investmentGoals.includes(goal)) {
      setInvestmentGoals(investmentGoals.filter(g => g !== goal));
    } else {
      setInvestmentGoals([...investmentGoals, goal]);
    }
  };

  const handleAssetToggle = (asset: string) => {
    if (preferredAssets.includes(asset)) {
      setPreferredAssets(preferredAssets.filter(a => a !== asset));
    } else {
      setPreferredAssets([...preferredAssets, asset]);
    }
  };

  const handleTickerToggle = (ticker: string) => {
    if (watchlist.includes(ticker)) {
      setWatchlist(watchlist.filter(t => t !== ticker));
    } else {
      setWatchlist([...watchlist, ticker]);
    }
  };

  const handleSubmit = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/onboard', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
          country,
          budget_range: budgetRange,
          investment_goals: investmentGoals.map(g => goalApiMap[g] || g),
          time_horizon: timeHorizon,
          risk_tolerance: riskTolerance,
          preferred_assets: preferredAssets.map(a => assetApiMap[a] || a),
          watchlist_tickers: watchlist,
          portfolio_summary: portfolioText
        })
      });

      if (res.ok) {
        // Move to the value preview step while the brief generates in the background
        setStep(4);
        // Trigger initial brief generation in the background
        fetch('/api/admin/generate', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' }
        });
      } else {
        alert('Something went wrong. Please check your inputs.');
      }
    } catch (err) {
      console.error(err);
      alert('Network error. Saving profile failed.');
    } finally {
      setLoading(false);
    }
  };

  const stepLabels = ['About you', 'Your goals', 'What to watch', 'Preview'];

  return (
    <div className="min-h-screen flex flex-col bg-slate-950 py-12 px-4 relative overflow-hidden">
      
      {/* Background radial glow */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[300px] rounded-full bg-indigo-900/5 blur-[120px] pointer-events-none" />

      {/* Brand Header */}
      <div className="flex flex-col items-center mb-8">
        <div className="flex items-center gap-2 mb-3">
          <div className="w-6 h-6 rounded bg-gradient-to-tr from-indigo-500 to-sky-400 flex items-center justify-center font-bold text-slate-950 text-xs">
            A
          </div>
          <span className="font-extrabold text-sm tracking-wider text-slate-400">APERTURE</span>
        </div>
        {/* Step progress */}
        <div className="flex items-center gap-1.5 mb-1">
          {[1, 2, 3, 4].map((s) => (
            <div 
              key={s} 
              className={`h-1 rounded-full transition-all duration-300 ${
                s <= step ? 'bg-indigo-500 w-10' : 'bg-slate-800 w-6'
              }`} 
            />
          ))}
        </div>
        {step < 4 && (
          <span className="text-[10px] text-slate-500 font-medium mt-1">
            Step {step} of 3 — {stepLabels[step - 1]}
          </span>
        )}
      </div>

      <main className="flex-grow flex justify-center items-start md:items-center">
        <div className={`w-full glass-panel rounded-3xl p-8 border border-slate-800/80 shadow-2xl ${step === 4 ? 'max-w-2xl' : 'max-w-xl'}`}>
          
          {/* STEP 1: Basic Identification */}
          {step === 1 && (
            <div className="space-y-6">
              <div>
                <h2 className="text-2xl font-bold text-white mb-2 flex items-center gap-2">
                  <User className="text-indigo-400" size={22} />
                  Let's set up your brief.
                </h2>
                <p className="text-sm text-slate-400">This takes about 2 minutes. We'll use your answers to personalise everything.</p>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                    Your Name
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Sarah Jenkins"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl bg-slate-900/60 border border-slate-800 focus:border-indigo-500 focus:outline-none text-slate-200 placeholder:text-slate-600 transition-all text-sm"
                  />
                  <p className="text-[10px] text-slate-600 mt-1.5">Your name is only used to personalise your brief. We don't sell your data.</p>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                    Country of Residence
                  </label>
                  <div className="relative">
                    <MapPin size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
                    <input
                      type="text"
                      required
                      placeholder="e.g. Kenya, United Kingdom"
                      value={country}
                      onChange={(e) => setCountry(e.target.value)}
                      className="w-full pl-10 pr-4 py-3 rounded-xl bg-slate-900/60 border border-slate-800 focus:border-indigo-500 focus:outline-none text-slate-200 placeholder:text-slate-600 transition-all text-sm"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                    How much are you working with? (roughly)
                  </label>
                  <div className="grid grid-cols-2 gap-3">
                    {['Under $10,000', '$10,000 - $50,000', '$50,000 - $200,000', '$200,000+'].map((budget) => (
                      <button
                        key={budget}
                        type="button"
                        onClick={() => setBudgetRange(budget)}
                        className={`p-3 rounded-xl border text-xs font-medium transition-all ${
                          budgetRange === budget 
                            ? 'bg-indigo-500/10 border-indigo-500 text-indigo-300' 
                            : 'bg-slate-900/40 border-slate-800/80 text-slate-400 hover:bg-slate-900'
                        }`}
                      >
                        {budget}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="flex justify-end pt-4">
                <button
                  type="button"
                  disabled={!name.trim()}
                  onClick={() => setStep(2)}
                  className="px-6 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-sm flex items-center gap-2 transition-all disabled:opacity-50"
                >
                  Continue
                  <ArrowRight size={16} />
                </button>
              </div>
            </div>
          )}

          {/* STEP 2: Investment Strategy */}
          {step === 2 && (
            <div className="space-y-6">
              <div>
                <h2 className="text-2xl font-bold text-white mb-2 flex items-center gap-2">
                  <Target className="text-indigo-400" size={22} />
                  What are you investing for?
                </h2>
                <p className="text-sm text-slate-400">No right answers here — just tell us what sounds like you.</p>
              </div>

              <div className="space-y-5">
                <div>
                  <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                    What's your main goal? Pick everything that applies.
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {goalOptions.map((goal) => {
                      const isSelected = investmentGoals.includes(goal);
                      return (
                        <button
                          key={goal}
                          type="button"
                          onClick={() => handleGoalToggle(goal)}
                          className={`px-4 py-2 rounded-full border text-xs font-medium transition-all ${
                            isSelected 
                              ? 'bg-indigo-500/10 border-indigo-500 text-indigo-300' 
                              : 'bg-slate-900/40 border-slate-800/80 text-slate-400 hover:bg-slate-900'
                          }`}
                        >
                          {goal}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                    How long do you plan to invest?
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    {['Under 2 years', '2 - 5 years', '5 - 10 years', '10+ years'].map((horizon) => (
                      <button
                        key={horizon}
                        type="button"
                        onClick={() => setTimeHorizon(horizon)}
                        className={`p-2.5 rounded-xl border text-xs font-medium transition-all ${
                          timeHorizon === horizon 
                            ? 'bg-indigo-500/10 border-indigo-500 text-indigo-300' 
                            : 'bg-slate-900/40 border-slate-800/80 text-slate-400 hover:bg-slate-900'
                        }`}
                      >
                        {horizon}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-3 flex items-center gap-1.5">
                    <Shield size={14} className="text-indigo-400" />
                    How comfortable are you with your balance going up and down?
                  </label>
                  <div className="grid grid-cols-3 gap-3">
                    {(['low', 'medium', 'high'] as const).map((r) => {
                      const cfg = riskConfig[r];
                      return (
                        <button
                          key={r}
                          type="button"
                          onClick={() => setRiskTolerance(r)}
                          className={`p-3.5 rounded-xl border text-left transition-all ${
                            riskTolerance === r 
                              ? cfg.activeClass
                              : 'bg-slate-900/40 border-slate-800/80 text-slate-400 hover:bg-slate-900'
                          }`}
                        >
                          <span className="block text-xs font-bold tracking-wide">{cfg.label}</span>
                          <span className="block text-[10px] mt-0.5 opacity-70 leading-snug">{cfg.sub}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              <div className="flex justify-between pt-4">
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="px-5 py-3 rounded-xl border border-slate-800 hover:bg-slate-900 text-slate-400 hover:text-slate-200 font-semibold text-sm flex items-center gap-2 transition-all"
                >
                  <ArrowLeft size={16} />
                  Back
                </button>
                <button
                  type="button"
                  onClick={() => setStep(3)}
                  className="px-6 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-sm flex items-center gap-2 transition-all"
                >
                  Next
                  <ArrowRight size={16} />
                </button>
              </div>
            </div>
          )}

          {/* STEP 3: Assets & Watchlist */}
          {step === 3 && (
            <div className="space-y-6">
              <div>
                <h2 className="text-2xl font-bold text-white mb-2 flex items-center gap-2">
                  <Eye className="text-indigo-400" size={22} />
                  What do you want to keep an eye on?
                </h2>
                <p className="text-sm text-slate-400">Pick the markets and companies that interest you. You can always change this later.</p>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                    What types of investments are you interested in?
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {assetOptions.map((asset) => {
                      const isSelected = preferredAssets.includes(asset);
                      return (
                        <button
                          key={asset}
                          type="button"
                          onClick={() => handleAssetToggle(asset)}
                          className={`px-3.5 py-2 rounded-xl border text-xs font-medium transition-all ${
                            isSelected 
                              ? 'bg-indigo-500/10 border-indigo-500 text-indigo-300' 
                              : 'bg-slate-900/40 border-slate-800/80 text-slate-400 hover:bg-slate-900'
                          }`}
                        >
                          {asset}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                    Companies to follow (choose a few to start)
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    {tickerOptions.map((t) => {
                      const isSelected = watchlist.includes(t.ticker);
                      return (
                        <button
                          key={t.ticker}
                          type="button"
                          onClick={() => handleTickerToggle(t.ticker)}
                          className={`p-3 rounded-xl border text-left transition-all flex items-center justify-between ${
                            isSelected 
                              ? 'bg-indigo-500/10 border-indigo-500/50 text-indigo-300' 
                              : 'bg-slate-900/40 border-slate-800/80 text-slate-400 hover:bg-slate-900'
                          }`}
                        >
                          <div>
                            <span className="font-bold text-sm block text-white">{t.ticker}</span>
                            <span className="text-[10px] text-slate-500 truncate block max-w-[150px]">{t.name}</span>
                          </div>
                          {isSelected && <CheckCircle size={14} className="text-indigo-400" />}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2 flex items-center gap-1">
                    <Upload size={12} className="text-slate-400" />
                    Already invested somewhere? Tell us what you hold (optional)
                  </label>
                  <textarea
                    rows={2}
                    placeholder={`e.g. "I have some Apple shares, a bit of cash in index funds, and a pension."`}
                    value={portfolioText}
                    onChange={(e) => setPortfolioText(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl bg-slate-900/60 border border-slate-800 focus:border-indigo-500 focus:outline-none text-slate-200 placeholder:text-slate-600 transition-all text-xs resize-none"
                  />
                  <p className="text-[10px] text-slate-600 mt-1.5">Not ready to share this yet? That's fine — skip it.</p>
                </div>
              </div>

              <div className="flex justify-between pt-4">
                <button
                  type="button"
                  onClick={() => setStep(2)}
                  className="px-5 py-3 rounded-xl border border-slate-800 hover:bg-slate-900 text-slate-400 hover:text-slate-200 font-semibold text-sm flex items-center gap-2 transition-all"
                >
                  <ArrowLeft size={16} />
                  Back
                </button>
                <button
                  type="button"
                  disabled={loading}
                  onClick={handleSubmit}
                  className="px-6 py-3 rounded-xl bg-gradient-to-r from-indigo-600 to-sky-600 hover:opacity-90 text-white font-bold text-sm flex items-center gap-2 transition-all shadow-lg shadow-indigo-600/20 disabled:opacity-50"
                >
                  {loading ? (
                    <div className="w-5 h-5 rounded-full border-2 border-white/30 border-t-white animate-spin" />
                  ) : (
                    <>
                      Show me my brief
                      <ArrowRight size={16} />
                    </>
                  )}
                </button>
              </div>
            </div>
          )}

          {/* STEP 4: Value Preview */}
          {step === 4 && (
            <div className="space-y-6">
              <div className="text-center">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-300 text-xs font-semibold mb-4">
                  <div className="w-1.5 h-1.5 rounded-full bg-indigo-400 animate-pulse" />
                  Your brief is being prepared…
                </div>
                <h2 className="text-xl font-bold text-white mb-2">
                  Here's a taste of what you'll see
                </h2>
                <p className="text-sm text-slate-400">While that's happening, here's an example of what Aperture sends you every morning.</p>
              </div>

              {/* Sample brief preview card */}
              <div className="relative rounded-2xl border border-slate-700/60 bg-slate-900/40 overflow-hidden">
                {/* SAMPLE watermark */}
                <div className="absolute top-3 right-3 text-[9px] font-bold tracking-widest text-slate-600 uppercase bg-slate-950/80 px-2 py-0.5 rounded border border-slate-800">
                  Sample
                </div>

                <div className="p-5 space-y-4">
                  {/* Date + confidence */}
                  <div className="flex justify-between items-center pb-3 border-b border-slate-800/60">
                    <div>
                      <span className="text-[10px] font-bold text-indigo-400 uppercase tracking-widest block mb-0.5">Your Morning Brief</span>
                      <span className="text-sm font-black text-white">What's happening today</span>
                    </div>
                    <span className="text-xs font-extrabold text-emerald-400">{SAMPLE_BRIEF.confidence_level}% confident</span>
                  </div>

                  {/* Recommended action */}
                  <div className="p-4 rounded-xl bg-indigo-950/40 border-l-2 border-indigo-500 border border-indigo-500/10">
                    <span className="text-[10px] font-extrabold text-indigo-400 uppercase tracking-widest block mb-1.5 flex items-center gap-1">
                      <Brain size={10} />
                      What Aperture suggests today
                    </span>
                    <p className="text-sm font-bold text-white mb-1.5">{SAMPLE_BRIEF.top_recommended_action}</p>
                    <p className="text-xs text-slate-400"><span className="text-slate-200 font-semibold">Why: </span>{SAMPLE_BRIEF.rationale}</p>
                  </div>

                  {/* Market summary */}
                  <div>
                    <h4 className="text-xs font-extrabold text-slate-400 uppercase tracking-wider flex items-center gap-1.5 mb-1.5">
                      <Activity size={12} />
                      What's moving
                    </h4>
                    <p className="text-xs text-slate-400 leading-relaxed">{SAMPLE_BRIEF.market_summary}</p>
                  </div>

                  {/* Sample recommendations */}
                  <div>
                    <h4 className="text-xs font-extrabold text-slate-400 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                      <TrendingUp size={12} />
                      Today's picks
                    </h4>
                    <div className="space-y-2">
                      {SAMPLE_RECOMMENDATIONS.map((rec) => {
                        const badgeColors: Record<string, string> = {
                          buy: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
                          watch: 'bg-indigo-500/10 text-indigo-400 border-indigo-500/20',
                          hold: 'bg-sky-500/10 text-sky-400 border-sky-500/20',
                          avoid: 'bg-rose-500/10 text-rose-400 border-rose-500/20',
                          wait: 'bg-amber-500/10 text-amber-400 border-amber-500/20'
                        };
                        const badgeLabels: Record<string, string> = {
                          buy: '↑ Consider buying',
                          watch: '◎ Worth watching',
                          hold: '⟳ Stay put',
                          avoid: '✕ Skip for now',
                          wait: '⧗ Wait and see'
                        };
                        return (
                          <div key={rec.asset_id} className="flex items-start justify-between gap-3 p-3 rounded-xl bg-slate-900/40 border border-slate-800/40">
                            <div className="flex-1 min-w-0">
                              <span className="font-extrabold text-xs text-white">{rec.asset_id}</span>
                              <span className="text-slate-500 font-normal text-[10px] ml-1.5">{rec.asset_name}</span>
                              <p className="text-[10px] text-slate-500 leading-normal mt-0.5 truncate">{rec.rationale}</p>
                            </div>
                            <span className={`shrink-0 text-[9px] font-bold tracking-wide px-2 py-0.5 rounded-full border ${badgeColors[rec.action_type]}`}>
                              {badgeLabels[rec.action_type]}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Sample lens sentiments */}
                  <div className="flex gap-2 flex-wrap pt-1">
                    {SAMPLE_SENTIMENTS.map((s) => (
                      <div key={s.lens} className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-slate-900/60 border border-slate-800/60">
                        <Layers size={10} className="text-slate-500" />
                        <span className="text-[9px] text-slate-500">{s.lens}:</span>
                        <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded ${s.color}`}>{s.sentiment}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => router.push('/dashboard')}
                className="w-full px-6 py-4 rounded-xl bg-gradient-to-r from-indigo-600 to-sky-600 hover:opacity-90 text-white font-bold text-sm flex items-center justify-center gap-2 transition-all shadow-lg shadow-indigo-600/20"
              >
                Take me to my dashboard
                <ArrowRight size={16} />
              </button>

              <p className="text-center text-[10px] text-slate-600">Your first real brief may take a minute or two to generate.</p>
            </div>
          )}

        </div>
      </main>
    </div>
  );
}
