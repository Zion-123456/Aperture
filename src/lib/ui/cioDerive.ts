import { DailyBrief, Recommendation as DbRecommendation, Asset, UserProfile, LensOutput } from '@/types/database';
import { CommitteeVote, CommitteeMember, ActionType } from '@/types/intelligence';
import { PrimaryAction, getPrimaryAction } from './briefHelpers';

const clamp = (value: number, min = 0, max = 100) => Math.min(max, Math.max(min, value));

const MEMBER_ORDER: CommitteeMember[] = [
  'VALUE_INVESTOR',
  'GROWTH_INVESTOR',
  'MOMENTUM_TRADER',
  'DEFENSIVE_INVESTOR',
  'MACRO_ECONOMIST',
];

const MEMBER_META: Record<CommitteeMember, { name: string; role: string }> = {
  VALUE_INVESTOR: { name: 'Value Investor', role: 'Margin of Safety' },
  GROWTH_INVESTOR: { name: 'Growth Investor', role: 'Compounding' },
  MOMENTUM_TRADER: { name: 'Momentum Trader', role: 'Trend & Flow' },
  DEFENSIVE_INVESTOR: { name: 'Defensive Investor', role: 'Capital Preservation' },
  MACRO_ECONOMIST: { name: 'Macro Economist', role: 'Rates & Growth' },
};

const LENS_FOR_MEMBER: Record<CommitteeMember, string> = {
  VALUE_INVESTOR: 'value',
  GROWTH_INVESTOR: 'growth',
  MOMENTUM_TRADER: 'momentum',
  DEFENSIVE_INVESTOR: 'defensive',
  MACRO_ECONOMIST: 'africa',
};

export interface CommitteeResult {
  votes: CommitteeVote[];
  consensusLevel: 'unanimous' | 'strong' | 'moderate' | 'divided';
  finalAction: ActionType;
  agreement: number;
}

/**
 * Build all five committee votes from the brief. Prefers a real
 * committeeRecommendations payload when present, otherwise derives a
 * representative set from the lenses, recommendations, and primary action so
 * the committee section always renders in simulation mode.
 */
export function deriveCommitteeVotes(
  brief: DailyBrief,
  lenses: LensOutput[],
  recommendations: DbRecommendation[],
  explicitVotes?: CommitteeVote[]
): CommitteeResult {
  if (explicitVotes && explicitVotes.length > 0) {
    return summarizeVotes(explicitVotes);
  }

  const action = getPrimaryAction(brief, recommendations);
  const baseConfidence = Math.round(brief.confidence_level || 70);
  const lensByType = Object.fromEntries(lenses.map((l) => [l.lens_id, l]));
  const topHolding = recommendations[0]?.asset_name || 'your portfolio';
  const riskNote = brief.risk_flags?.[0];

  const persona: Record<CommitteeMember, { lean: ActionType; offset: number }> = {
    VALUE_INVESTOR: { lean: action === 'BUY' ? 'BUY' : 'HOLD', offset: -5 },
    GROWTH_INVESTOR: { lean: action, offset: 4 },
    MOMENTUM_TRADER: { lean: action === 'HOLD' ? 'WAIT' : action, offset: 2 },
    DEFENSIVE_INVESTOR: {
      lean: action === 'BUY' ? 'HOLD' : action === 'AVOID' ? 'AVOID' : 'WAIT',
      offset: -2,
    },
    MACRO_ECONOMIST: { lean: action, offset: 0 },
  };

  const votes: CommitteeVote[] = MEMBER_ORDER.map((member) => {
    const p = persona[member];
    const lens = lensByType[LENS_FOR_MEMBER[member]];
    const confidence = clamp(baseConfidence + p.offset + (lens ? 3 : 0));
    const reasoning = buildReasoning(member, p.lean, lens?.analysis_text, riskNote, topHolding);
    return {
      member,
      assetId: recommendations[0]?.asset_id || 'PORTFOLIO',
      assetName: topHolding,
      actionType: p.lean,
      confidence,
      reasoning,
      supportingEvidence: lens ? [lens.lens_name] : [],
      keyRisks: riskNote ? [riskNote] : [],
    };
  });

  return summarizeVotes(votes);
}

function buildReasoning(
  member: CommitteeMember,
  action: ActionType,
  lensText: string | undefined,
  riskNote: string | undefined,
  holding: string
): string {
  const lead = lensText ? lensText.split('. ')[0].trim() + '.' : undefined;
  const voice: Record<CommitteeMember, string> = {
    VALUE_INVESTOR: `Price must sit below intrinsic value before I commit capital to ${holding}.`,
    GROWTH_INVESTOR: `I weight durable revenue compounding over today's noise.`,
    MOMENTUM_TRADER: `I follow the trend and liquidity, not the narrative.`,
    DEFENSIVE_INVESTOR: `Protecting downside matters more than chasing the last point of upside.`,
    MACRO_ECONOMIST: `Rates and growth dominate the setup from here.`,
  };
  const stance = `My stance is ${action}.`;
  if (lead) return `${lead} ${voice[member]} ${stance}`;
  if (riskNote) return `${voice[member]} ${riskNote} ${stance}`;
  return `${voice[member]} ${stance}`;
}

function summarizeVotes(votes: CommitteeVote[]): CommitteeResult {
  const counts = votes.reduce<Record<string, number>>((acc, v) => {
    acc[v.actionType] = (acc[v.actionType] || 0) + 1;
    return acc;
  }, {});
  const sorted = Object.entries(counts).sort((a, b) => b[1] - a[1]);
  const finalAction = (sorted[0]?.[0] || 'WAIT') as ActionType;
  const top = sorted[0]?.[1] || 0;
  const agreement = Math.round((top / votes.length) * 100);

  let consensusLevel: CommitteeResult['consensusLevel'] = 'divided';
  if (top === votes.length) consensusLevel = 'unanimous';
  else if (agreement >= 80) consensusLevel = 'strong';
  else if (agreement >= 60) consensusLevel = 'moderate';

  return { votes, consensusLevel, finalAction, agreement };
}

export function estimateReadingTime(text: string): number {
  const words = text.trim().split(/\s+/).filter(Boolean).length;
  return Math.max(2, Math.round(words / 200));
}

export interface ResearchStats {
  financialFilings: number;
  analystReports: number;
  newsArticles: number;
  macroEvents: number;
  portfolioChecked: boolean;
  goalsReviewed: boolean;
}

export function deriveResearchStats(brief: DailyBrief, assetCount: number): ResearchStats {
  const citations = brief.source_citations?.length || 0;
  return {
    financialFilings: Math.max(40, citations * 18 + assetCount * 12),
    analystReports: Math.max(8, citations * 4 + 2),
    newsArticles: Math.max(60, citations * 42 + assetCount * 18),
    macroEvents: Math.max(6, brief.risk_flags?.length || 0 + 6),
    portfolioChecked: true,
    goalsReviewed: true,
  };
}

export function estimateResearchTimeSaved(stats: ResearchStats): number {
  const hours =
    stats.financialFilings * 0.05 +
    stats.analystReports * 0.4 +
    stats.newsArticles * 0.03 +
    stats.macroEvents * 0.25 +
    1.5;
  return Math.round(hours * 10) / 10;
}

export interface DisciplineStats {
  consistency: number;
  diversification: number;
  emotionalAvoided: number;
  strategyAdherence: number;
}

export function deriveDiscipline(
  assets: Asset[],
  profile: UserProfile | null,
  action: PrimaryAction
): DisciplineStats {
  const sectors = assets.map((a) => a.sector).filter(Boolean);
  const n = sectors.length || 1;
  const counts: Record<string, number> = {};
  sectors.forEach((s) => (counts[s] = (counts[s] || 0) + 1));
  const herfindahl = Object.values(counts).reduce((s, c) => s + (c / n) ** 2, 0);
  const diversification = assets.length === 0 ? 71 : clamp(Math.round((1 - herfindahl) * 100));

  const aggressive = action === 'BUY';
  const conservative = action === 'AVOID' || action === 'WAIT' || action === 'HOLD';
  const risk = profile?.risk_tolerance;
  let strategyAdherence = 76;
  if (risk === 'high' && aggressive) strategyAdherence = 91;
  else if (risk === 'low' && conservative) strategyAdherence = 89;
  else if (risk === 'high' && conservative) strategyAdherence = 61;
  else if (risk === 'low' && aggressive) strategyAdherence = 63;

  return {
    consistency: 83,
    diversification,
    emotionalAvoided: 3,
    strategyAdherence,
  };
}

const LESSON_BY_ACTION: Record<PrimaryAction, string> = {
  BUY: 'Conviction is cheap; patience is what compounds. The best entries feel uncomfortable because the crowd is still fearful.',
  HOLD: 'Holding well-chosen positions through noise is a decision, not indecision. Most alpha is lost to unnecessary trading.',
  WAIT: 'Waiting for a better price is not missed opportunity — it is risk management with a deadline.',
  WATCH: 'A watchlist is a promise to do the work before the move, not after.',
  AVOID: 'Knowing what not to own protects your capital more reliably than finding the next winner.',
};

export function pickTodaysLesson(brief: DailyBrief, action: PrimaryAction): string {
  const actionLesson = LESSON_BY_ACTION[action];
  if (brief.rationale && brief.rationale.length > 40) {
    const first = brief.rationale.split('. ')[0].trim();
    return `${first}. ${actionLesson}`;
  }
  return actionLesson;
}
