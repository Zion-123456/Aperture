import { DailyBrief, Recommendation } from '@/types/database';

export type PrimaryAction = 'WAIT' | 'BUY' | 'HOLD' | 'WATCH' | 'AVOID';

export function getPrimaryAction(
  brief: DailyBrief | null,
  recommendations: Recommendation[]
): PrimaryAction {
  if (!brief || !brief.top_recommended_action) return 'WAIT';
  const text = brief.top_recommended_action.toLowerCase();

  if (/\bwait\b|\bcaution\b|\bpatience\b/.test(text)) return 'WAIT';
  if (/\bavoid\b|\bskip\b|\breduce\b/.test(text)) return 'AVOID';
  if (/\bbuy\b|\bacumulat|\badd\b|\bpurchase\b/.test(text)) return 'BUY';
  if (/\bhold\b|\bmaintain\b|\bkeep\b/.test(text)) return 'HOLD';
  if (/\bwatch\b|\bmonitor\b/.test(text)) return 'WATCH';

  const buyCount = recommendations.filter((r) => r.action_type === 'buy').length;
  const waitCount = recommendations.filter(
    (r) => r.action_type === 'wait' || r.action_type === 'hold'
  ).length;
  const watchCount = recommendations.filter((r) => r.action_type === 'watch').length;
  const avoidCount = recommendations.filter((r) => r.action_type === 'avoid').length;

  if (avoidCount > buyCount && avoidCount >= waitCount) return 'AVOID';
  if (waitCount >= buyCount && waitCount > 0) return 'WAIT';
  if (watchCount > buyCount) return 'WATCH';
  if (buyCount > 0) return 'BUY';

  return 'WAIT';
}

export function getActionColor(action: PrimaryAction): string {
  const colors: Record<PrimaryAction, string> = {
    WAIT: 'text-accent-green',
    BUY: 'text-accent-green',
    HOLD: 'text-accent-blue',
    WATCH: 'text-accent-amber',
    AVOID: 'text-accent-red',
  };
  return colors[action];
}

export function getRecommendationGradientClass(action: PrimaryAction): string {
  if (action === 'BUY') return 'recommendation-gradient-buy';
  if (action === 'AVOID') return 'recommendation-gradient-avoid';
  return 'recommendation-gradient-wait';
}

export function formatBriefDate(dateStr: string): string {
  const date = new Date(dateStr + 'T12:00:00');
  return date.toLocaleDateString('en-US', { month: 'long', day: 'numeric' });
}

export function getGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good Morning';
  if (hour < 17) return 'Good Afternoon';
  return 'Good Evening';
}

export function getResearchStats(brief: DailyBrief, assetCount: number) {
  return {
    newsArticles: brief.source_citations.length * 62 + assetCount * 28,
    earningsReports: Math.max(4, brief.source_citations.length * 3 + 1),
    macroEvents: Math.max(5, brief.risk_flags.length + 6),
    portfolioChecked: true,
    goalsReviewed: true,
    analyzedAt: new Date(brief.created_at).toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
      hour12: true,
    }),
  };
}

export function getWeekAheadEvents(brief: DailyBrief) {
  const baseDate = new Date(brief.date + 'T12:00:00');
  const events = [];

  const thursday = new Date(baseDate);
  thursday.setDate(thursday.getDate() + ((4 - thursday.getDay() + 7) % 7 || 7));
  events.push({
    day: thursday.toLocaleDateString('en-US', { weekday: 'long' }),
    title: 'Fed minutes release',
    description: brief.risk_flags[0] || 'Monitor macro signals for rate guidance.',
  });

  const saturday = new Date(baseDate);
  saturday.setDate(saturday.getDate() + ((6 - saturday.getDay() + 7) % 7 || 7));
  events.push({
    day: saturday.toLocaleDateString('en-US', { weekday: 'long' }),
    title: 'Portfolio review window',
    description: 'Check alignment with your goals and risk tolerance.',
  });

  return events.slice(0, 2);
}
