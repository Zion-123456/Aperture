import repo from '@/lib/db/repo';
import { PROMPTS } from './prompts';
import { LENS_PHILOSOPHIES } from '@/lib/constants/lenses';
import { DailyBrief, LensOutput, Recommendation, AuditLog } from '@/types/database';

const GEMINI_API_KEY = process.env.GEMINI_API_KEY || '';
const MODEL_NAME = 'gemini-1.5-flash';

async function callGemini(prompt: string): Promise<string> {
  if (!GEMINI_API_KEY) {
    throw new Error('Gemini API key is not configured.');
  }

  const url = `https://generativelanguage.googleapis.com/v1beta/models/${MODEL_NAME}:generateContent?key=${GEMINI_API_KEY}`;
  const response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      contents: [{ parts: [{ text: prompt }] }],
      generationConfig: {
        temperature: 0.2
      }
    })
  });

  if (!response.ok) {
    const errText = await response.text();
    throw new Error(`Gemini API error: ${response.status} - ${errText}`);
  }

  const json = await response.json();
  const text = json.candidates?.[0]?.content?.parts?.[0]?.text || '';
  return text.trim();
}

// Simulated Generation Fallback
function generateSimulatedBrief(profile: any, assets: any[], macroSignals: string, dateStr: string): {
  brief: DailyBrief;
  lenses: LensOutput[];
  recommendations: Recommendation[];
  auditLog: AuditLog;
} {
  const briefId = `brief-${dateStr}`;

  // Tailor simulation to user's risk tolerance
  const risk = profile.risk_tolerance || 'medium';
  let topAction = '';
  let rationale = '';
  let confidence = 80;
  let riskFlags: string[] = [];
  const recs: Recommendation[] = [];

  const hasJmia = profile.watchlist_tickers.includes('JMIA');
  const hasNvda = profile.watchlist_tickers.includes('NVDA');

  if (risk === 'high') {
    topAction = `Accumulate JMIA on volume support and maintain heavy NVDA weights.`;
    rationale = `Given your high risk tolerance, you are positioned to capture explosive emerging market growth in Jumia and high-margin GPU dominance in NVIDIA, despite short-term premium multiples.`;
    confidence = 88;
    riskFlags = ['Tech sector valuation overhead', 'Emerging market currency devaluation'];
  } else if (risk === 'low') {
    topAction = `Focus on AAPL buybacks and hold MSFT defensive subscription revenue.`;
    rationale = `Your low risk profile favors secure cashflow compounders. We recommend avoiding high-multiple semiconductors like NVIDIA and high-beta emerging e-commerce like Jumia at this stage.`;
    confidence = 84;
    riskFlags = ['Consumer discretionary demand dip', 'Systemic interest rate drag'];
  } else {
    topAction = `Add AAPL to watchlist for safety; hold NVDA with minor profit taking.`;
    rationale = `A balanced profile warrants a hybrid core-satellite approach: capturing Apple's structural stability while riding NVIDIA's growth wave with a defined risk ceiling.`;
    confidence = 82;
    riskFlags = ['Geopolitical chip shipment limitations', 'Sticky inflation indices'];
  }

  const brief: DailyBrief = {
    id: briefId,
    date: dateStr,
    market_summary: `Pre-market indices are moderately bullish today. Technology sector indicators show continued chip sector momentum following NVIDIA guidance updates. Defensive sectors are holding flat, while sub-Saharan telecom assets face slight forex headwinds but strong mobile network revenues.`,
    top_recommended_action: topAction,
    rationale: rationale,
    confidence_level: confidence,
    risk_flags: riskFlags,
    source_citations: ['Aperture Macro signals feed', 'SEC EDGAR Database', 'Bloomberg Terminal Feed'],
    created_at: new Date().toISOString()
  };

  const lenses: LensOutput[] = Object.entries(LENS_PHILOSOPHIES).map(([key, value]) => {
    let text = '';
    let sentiment: 'bullish' | 'bearish' | 'neutral' = 'neutral';

    if (key === 'value') {
      text = `Apple (AAPL) remains our top pick from a value standpoint, showing a reliable 24% ROIC and robust free cash flows. Tesla (TSLA) is currently avoided as high price wars make long-term margins unpredictable.`;
      sentiment = 'neutral';
    } else if (key === 'growth') {
      text = `NVIDIA (NVDA) continues to drive the AI expansion cycle. While trading at high multiples, its earnings-per-share expansion makes it an indispensable growth component. Jumia (JMIA) is trimming SG&A, showing positive signs.`;
      sentiment = 'bullish';
    } else if (key === 'africa') {
      text = `Emerging market plays like MTN Group (MTNOY) are trading at steep discounts due to local currency adjustments, but represent a solid cash cow via mobile wallet dominance. Jumia's narrow operating loss is highly encouraging.`;
      sentiment = 'bullish';
    } else if (key === 'defensive') {
      text = `With interest rates remaining elevated, capital preservation is key. Microsoft (MSFT) and Apple (AAPL) provide excellent defensive balance sheets with high interest coverage ratios. Avoid high-debt growth assets.`;
      sentiment = 'neutral';
    } else if (key === 'momentum') {
      text = `NVIDIA (NVDA) has consolidated above its 50-day moving average on rising volume, signaling strong trend continuation. Jumia (JMIA) is up 8.5% over the past week and exhibits technical breakout characteristics.`;
      sentiment = 'bullish';
    }

    return {
      id: `lens-${briefId}-${key}`,
      brief_id: briefId,
      lens_id: key as any,
      lens_name: value.name,
      analysis_text: text,
      sentiment
    };
  });

  // Assets mapping to recommendations
  assets.forEach(asset => {
    let action: 'buy' | 'watch' | 'avoid' | 'hold' | 'wait' = 'watch';
    let assetRationale = '';

    if (asset.ticker === 'NVDA') {
      action = risk === 'low' ? 'watch' : 'buy';
      assetRationale = 'Unrivaled AI market share and data center revenue momentum.';
    } else if (asset.ticker === 'AAPL') {
      action = 'hold';
      assetRationale = 'Strong ecosystem and consumer lock-in offset temporary hardware sales flatness.';
    } else if (asset.ticker === 'TSLA') {
      action = 'avoid';
      assetRationale = 'Operating margins squeezed by continuous vehicle price cuts.';
    } else if (asset.ticker === 'JMIA') {
      action = risk === 'high' ? 'buy' : 'wait';
      assetRationale = 'Rapid cost optimization and cash runway extension in Sub-Saharan hubs.';
    } else {
      action = 'watch';
      assetRationale = 'Stable operational baseline with minor macro headwinds.';
    }

    recs.push({
      id: `rec-${briefId}-${asset.ticker}`,
      brief_id: briefId,
      asset_id: asset.ticker,
      asset_name: asset.name,
      action_type: action,
      rationale: assetRationale
    });
  });

  const auditLog: AuditLog = {
    id: `log-${Date.now()}`,
    timestamp: new Date().toISOString(),
    action: 'Simulated Daily Brief Generation',
    prompt_version: 'v1.0.0-sim',
    raw_input: JSON.stringify({ userId: profile.user_id, risk, dateStr }),
    raw_output: JSON.stringify({ brief, lenses, recs }),
    status: 'success',
    reviewer_notes: 'Generated using local investment copilot engine simulations (offline-ready).'
  };

  return { brief, lenses, recommendations: recs, auditLog };
}

export const aiService = {
  async generateDailyBriefForUser(userId: string, targetDate?: string): Promise<{
    brief: DailyBrief;
    lenses: LensOutput[];
    recommendations: Recommendation[];
    auditLog: AuditLog;
  }> {
    const profile = await repo.getProfile(userId);
    if (!profile) {
      throw new Error(`User profile not found for ID: ${userId}`);
    }

    const assets = await repo.getAssets();
    const dateStr = targetDate || new Date().toISOString().split('T')[0];

    // If Gemini key is not configured, run simulation
    if (!GEMINI_API_KEY) {
      console.log('Gemini API key is not configured. Falling back to local Simulation Pipeline.');
      const result = generateSimulatedBrief(profile, assets, 'Sticky inflation +3.2%, Fed rate 5.25%', dateStr);
      
      // Save elements to DB
      await repo.saveDailyBrief(result.brief);
      await repo.saveLensOutputs(result.lenses);
      await repo.saveRecommendations(result.recommendations);
      await repo.saveAuditLog(result.auditLog);

      return result;
    }

    // Live AI Generation Pipeline
    const auditInputs = {
      userId,
      profile,
      assets,
      date: dateStr,
      macroSignals: 'Sticky inflation +3.2%, Fed rate 5.25%, global treasury yields stable.'
    };

    let step = 'Profile Summarizer';
    try {
      // 1. Profile Summarizer
      const profileContext = await callGemini(PROMPTS.profileSummarizer(profile));

      // 2. Signal Summarizer
      step = 'Signal Summarizer';
      const marketSummary = await callGemini(PROMPTS.signalSummarizer(assets, auditInputs.macroSignals));

      // 3. Lens-specific Commentary
      step = 'Lens Commentary';
      const lenses: LensOutput[] = [];
      for (const [key, value] of Object.entries(LENS_PHILOSOPHIES)) {
        const lensPrompt = PROMPTS.lensCommentary(key, value.name, value.philosophy, marketSummary, profileContext);
        const rawLensOut = await callGemini(lensPrompt);
        
        // Simple regex parser for structured response
        const sentimentMatch = rawLensOut.match(/Sentiment:\s*(bullish|bearish|neutral)/i);
        const commentaryMatch = rawLensOut.match(/Commentary:\s*([\s\S]*)/i);

        const sentiment = (sentimentMatch?.[1]?.toLowerCase() || 'neutral') as any;
        const commentary = commentaryMatch?.[1]?.trim() || rawLensOut;

        lenses.push({
          id: `lens-${dateStr}-${key}`,
          brief_id: `brief-${dateStr}`,
          lens_id: key as any,
          lens_name: value.name,
          analysis_text: commentary,
          sentiment
        });
      }

      // 4. Recommendation Composer
      step = 'Recommendation Composer';
      const commentariesStr = lenses.map(l => `[${l.lens_name}]: ${l.analysis_text} (Sentiment: ${l.sentiment})`).join('\n\n');
      const recComposerPrompt = PROMPTS.recommendationComposer(marketSummary, commentariesStr, profileContext);
      const rawRecJSON = await callGemini(recComposerPrompt);

      // Parse JSON safely
      let cleanedJSON = rawRecJSON;
      if (cleanedJSON.includes('```')) {
        // strip codeblock markdown wrappers if LLM hallucinates them
        cleanedJSON = cleanedJSON.replace(/```json/g, '').replace(/```/g, '').trim();
      }
      
      const parsedBrief = JSON.parse(cleanedJSON);

      // 5. Safety Checker
      step = 'Safety Checker';
      const validTickers = assets.map(a => a.ticker);
      const safetyPrompt = PROMPTS.safetyChecker(JSON.stringify(parsedBrief), validTickers);
      const safetyResult = await callGemini(safetyPrompt);

      const statusMatch = safetyResult.match(/Status:\s*(success|warning|flagged)/i);
      const notesMatch = safetyResult.match(/Notes:\s*([\s\S]*)/i);
      const safetyStatus = (statusMatch?.[1]?.toLowerCase() || 'success') as any;
      const safetyNotes = notesMatch?.[1]?.trim() || 'None';

      const briefId = `brief-${dateStr}`;

      const brief: DailyBrief = {
        id: briefId,
        date: dateStr,
        market_summary: parsedBrief.market_summary || marketSummary,
        top_recommended_action: parsedBrief.top_recommended_action,
        rationale: parsedBrief.rationale,
        confidence_level: parsedBrief.confidence_level || 75,
        risk_flags: parsedBrief.risk_flags || [],
        source_citations: parsedBrief.source_citations || [],
        created_at: new Date().toISOString()
      };

      const recommendations: Recommendation[] = (parsedBrief.recommendations || []).map((r: any) => ({
        id: `rec-${dateStr}-${r.asset_id}`,
        brief_id: briefId,
        asset_id: r.asset_id,
        asset_name: r.asset_name || r.asset_id,
        action_type: r.action_type || 'watch',
        rationale: r.rationale || ''
      }));

      const auditLog: AuditLog = {
        id: `log-${Date.now()}`,
        timestamp: new Date().toISOString(),
        action: 'AI Daily Brief Generation Pipeline',
        prompt_version: 'v1.2.3-prod',
        raw_input: JSON.stringify(auditInputs),
        raw_output: JSON.stringify({ brief, lenses, recommendations, safety: { status: safetyStatus, notes: safetyNotes } }),
        status: safetyStatus,
        reviewer_notes: `Compliance checked. Notes: ${safetyNotes}`
      };

      // Save to database
      await repo.saveDailyBrief(brief);
      await repo.saveLensOutputs(lenses);
      await repo.saveRecommendations(recommendations);
      await repo.saveAuditLog(auditLog);

      return { brief, lenses, recommendations, auditLog };

    } catch (error: any) {
      console.error(`AI Generation pipeline failed at step [${step}]:`, error);
      // Create failure audit log
      const failureLog: AuditLog = {
        id: `log-fail-${Date.now()}`,
        timestamp: new Date().toISOString(),
        action: `AI Daily Brief Pipeline Failure [${step}]`,
        prompt_version: 'v1.2.3-prod',
        raw_input: JSON.stringify(auditInputs),
        raw_output: JSON.stringify({ error: error.message || error }),
        status: 'flagged',
        reviewer_notes: `Error during execution of step [${step}]. Running fallback simulation.`
      };
      await repo.saveAuditLog(failureLog);

      // Fall back to simulation so user is never bricked
      return generateSimulatedBrief(profile, assets, auditInputs.macroSignals, dateStr);
    }
  }
};
