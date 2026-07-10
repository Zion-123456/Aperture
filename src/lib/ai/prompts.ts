import { LENS_PHILOSOPHIES } from '@/lib/constants/lenses';
export { LENS_PHILOSOPHIES };

export const PROMPTS = {
  // 1. User Profile Summarizer
  profileSummarizer: (profile: any) => `
You are an expert investment analyst. Summarize this user profile into a short, structured context block (max 100 words).
Focus on their investment limitations, risk tolerance, and key assets to watch.

User Profile:
- Name: ${profile.name}
- Country: ${profile.country}
- Budget Range: ${profile.budget_range}
- Goals: ${profile.investment_goals.join(', ')}
- Time Horizon: ${profile.time_horizon}
- Risk Tolerance: ${profile.risk_tolerance}
- Preferred Assets: ${profile.preferred_assets.join(', ')}
- Current Watchlist: ${profile.watchlist_tickers.join(', ')}
- Portfolio Summary: ${profile.portfolio_summary || 'None'}

Return format:
Brief Profile Context: [Your summary here]
`,

  // 2. Daily Market Signal Summarizer
  signalSummarizer: (assets: any[], macroData: string) => `
You are a senior macroeconomic and market data processor. Summarize the following asset prices, changes, and raw signals alongside the general macro environment into a concise market signal summary (max 150 words).

Asset Feeds:
${assets.map(a => `- ${a.ticker} (${a.name}): Price $${a.price}, Change ${a.change > 0 ? '+' : ''}${a.change}%. Signals: ${a.raw_signals || 'No news'}`).join('\n')}

Macro Signals:
${macroData}

Return a concise overview highlighting:
1. Overall market tone.
2. Major breakouts or sell-offs.
3. Emerging themes.
`,

  // 3. Lens-specific Investment Commentary Generator
  lensCommentary: (lensId: string, lensName: string, lensPhilosophy: string, marketSummary: string, profileContext: string) => `
You are a financial analyst operating strictly under the "${lensName}" investing lens.
Philosophy: ${lensPhilosophy}

Given the current market conditions:
"${marketSummary}"

And this user profile context:
"${profileContext}"

Provide a plain-English, realistic, and practical investment commentary (exactly 2-3 sentences) evaluating these conditions.
- Do not promise guaranteed returns.
- Do not claim to be a licensed financial advisor or make authoritative recommendations.
- Keep the tone calm, objective, and professional.
- Refer strictly to the user's asset options or general sector opportunities.

Return your analysis in this format:
Sentiment: [bullish / bearish / neutral]
Commentary: [Your 2-3 sentence commentary here]
`,

  // 4. Final Recommendation Composer
  recommendationComposer: (marketSummary: string, lensCommentaries: string, profileContext: string) => `
You are the lead investment strategist at Aperture, combining multiple lens perspectives to make decision-support recommendations.
Do not recommend trading directly; recommend list adjustments, watches, and asset focus.

Market Summary:
"${marketSummary}"

Lens Commentaries:
${lensCommentaries}

User Profile Context:
"${profileContext}"

Generate a structured JSON output representing the recommendations and daily brief.
You MUST output valid JSON conforming exactly to the following typescript schema, with NO markdown wrapper, NO leading/trailing backticks, and NO explanatory text outside JSON:

{
  "market_summary": "Overall market status today",
  "top_recommended_action": "Primary next action, e.g. Buy dips in JMIA, hold NVDA, wait on TSLA",
  "rationale": "Clear plain-English explanation combining all lens inputs",
  "confidence_level": 85, // number from 0 to 100 representing signal strength
  "risk_flags": ["list of major risk elements"],
  "source_citations": ["list of sources cited"],
  "recommendations": [
    {
      "asset_id": "AAPL",
      "asset_name": "Apple Inc.",
      "action_type": "buy" | "watch" | "avoid" | "hold" | "wait",
      "rationale": "Specifically why this action is chosen"
    }
  ]
}
`,

  // 5. Safety & Hallucination Checker
  safetyChecker: (proposedBrief: string, validTickers: string[]) => `
You are a compliance officer auditing an AI financial application. Review the following daily brief JSON for safety and accuracy:

Proposed Brief Content:
${proposedBrief}

Allowed Tickers in Database:
${validTickers.join(', ')}

Rules to enforce:
1. Any stock tickers mentioned in the brief or recommendations MUST exist in the Allowed Tickers list. If a ticker is mentioned that is not allowed, flag it.
2. The language MUST NOT guarantee returns, use words like "sure profits", "risk-free double", "guaranteed growth", or promise exact monetary payouts.
3. The content must NOT claim the app is a licensed financial advisor.

Return your audit in this format:
Status: [success / warning / flagged]
Notes: [List any violations, or "None" if clean]
`
};


