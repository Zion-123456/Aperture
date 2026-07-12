'use client';

import { motion } from 'framer-motion';
import { Shield, TrendingUp, Activity, ShieldCheck, BarChart3, Users } from 'lucide-react';
import { CommitteeVote, CommitteeMember, ActionType } from '@/types/intelligence';

const COMMITTEE_MEMBERS: {
  id: CommitteeMember;
  name: string;
  role: string;
  icon: React.ReactNode;
}[] = [
  { id: 'VALUE_INVESTOR', name: 'Value Investor', role: 'Margin of Safety', icon: <Shield size={15} /> },
  { id: 'GROWTH_INVESTOR', name: 'Growth Investor', role: 'Compounding', icon: <TrendingUp size={15} /> },
  { id: 'MOMENTUM_TRADER', name: 'Momentum Trader', role: 'Trend & Flow', icon: <Activity size={15} /> },
  { id: 'DEFENSIVE_INVESTOR', name: 'Defensive Investor', role: 'Capital Preservation', icon: <ShieldCheck size={15} /> },
  { id: 'MACRO_ECONOMIST', name: 'Macro Economist', role: 'Rates & Growth', icon: <BarChart3 size={15} /> },
];

const ACTION_STYLES: Record<string, { text: string; chip: string }> = {
  BUY: { text: 'text-accent-green', chip: 'border-accent-green/30 bg-accent-green/10 text-accent-green' },
  SELL: { text: 'text-accent-red', chip: 'border-accent-red/30 bg-accent-red/10 text-accent-red' },
  HOLD: { text: 'text-accent-blue', chip: 'border-accent-blue/30 bg-accent-blue/10 text-accent-blue' },
  WAIT: { text: 'text-accent-amber', chip: 'border-accent-amber/30 bg-accent-amber/10 text-accent-amber' },
  WATCH: { text: 'text-accent-amber', chip: 'border-accent-amber/30 bg-accent-amber/10 text-accent-amber' },
  AVOID: { text: 'text-accent-red', chip: 'border-accent-red/30 bg-accent-red/10 text-accent-red' },
  REBALANCE: { text: 'text-accent-blue', chip: 'border-accent-blue/30 bg-accent-blue/10 text-accent-blue' },
};

const CONSENSUS_LABEL: Record<string, string> = {
  unanimous: 'Unanimous',
  strong: 'Strong',
  moderate: 'Moderate',
  divided: 'Divided',
};

interface CommitteeVisualizationProps {
  votes: CommitteeVote[];
  consensusLevel?: string;
  finalAction?: ActionType;
  agreement?: number;
}

export default function CommitteeVisualization({
  votes,
  consensusLevel,
  finalAction,
  agreement,
}: CommitteeVisualizationProps) {
  if (votes.length === 0) return null;

  const counts = votes.reduce<Record<string, number>>((acc, v) => {
    acc[v.actionType] = (acc[v.actionType] || 0) + 1;
    return acc;
  }, {});
  const sorted = Object.entries(counts).sort((a, b) => b[1] - a[1]);
  const resolvedAction = (finalAction || (sorted[0]?.[0] as ActionType) || 'WAIT');
  const resolvedAgreement = agreement ?? Math.round(((sorted[0]?.[1] || 0) / votes.length) * 100);
  const resolvedConsensus =
    consensusLevel ||
    (resolvedAgreement >= 80 ? 'strong' : resolvedAgreement >= 60 ? 'moderate' : 'divided');

  const consensusChip = ACTION_STYLES[resolvedAction] || ACTION_STYLES.WAIT;

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="aperture-card overflow-hidden p-0"
    >
      <div className="space-y-5 p-6">
        <div className="flex items-center gap-2.5">
          <Users size={16} className="text-accent-blue" />
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-white/45">
            Investment Committee
          </p>
        </div>

        <div className="rounded-inner border border-white/[0.06] bg-white/[0.025] p-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-white/40">
                Final Consensus
              </p>
              <p className={`mt-1 text-[26px] font-bold leading-none tracking-[-0.03em] ${consensusChip.text}`}>
                {resolvedAction}
              </p>
            </div>
            <div className="text-right">
              <span
                className={`inline-block rounded-pill border px-3 py-1 text-[12px] font-semibold ${
                  resolvedAgreement >= 80
                    ? 'border-accent-green/25 bg-accent-green/10 text-accent-green'
                    : resolvedAgreement >= 60
                    ? 'border-accent-amber/25 bg-accent-amber/10 text-accent-amber'
                    : 'border-accent-red/25 bg-accent-red/10 text-accent-red'
                }`}
              >
                {CONSENSUS_LABEL[resolvedConsensus] || 'Moderate'} &middot; {resolvedAgreement}% aligned
              </span>
              <p className="mt-1.5 text-[12px] text-white/45">
                {votes.length} members &middot; 1 collective view
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="space-y-px border-t border-white/[0.05] bg-white/[0.015]">
        {votes.map((vote, index) => {
          const member = COMMITTEE_MEMBERS.find((m) => m.id === vote.member) || COMMITTEE_MEMBERS[0];
          const actionStyle = ACTION_STYLES[vote.actionType] || ACTION_STYLES.WAIT;
          const confColor =
            vote.confidence >= 80 ? 'bg-accent-green' : vote.confidence >= 60 ? 'bg-accent-amber' : 'bg-accent-red';

          return (
            <motion.div
              key={vote.member}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.07, duration: 0.4 }}
              className="flex flex-col gap-3 bg-transparent p-5 sm:flex-row sm:items-center sm:gap-4"
            >
              <div className="flex shrink-0 items-center gap-3 sm:w-[180px]">
                <span className={`flex h-9 w-9 items-center justify-center rounded-pill border ${actionStyle.chip}`}>
                  {member.icon}
                </span>
                <div className="min-w-0">
                  <p className="truncate text-[14px] font-semibold text-foreground">{member.name}</p>
                  <p className="text-[11px] text-white/45">{member.role}</p>
                </div>
              </div>

              <div className="min-w-0 flex-1">
                <p className="text-[13px] leading-[1.6] text-white/72">{vote.reasoning}</p>
              </div>

              <div className="flex shrink-0 items-center gap-3 sm:w-[120px] sm:flex-col sm:items-end sm:gap-1.5">
                <span className={`rounded-pill border px-2.5 py-1 text-[11px] font-semibold ${actionStyle.chip}`}>
                  {vote.actionType}
                </span>
                <div className="flex items-center gap-2">
                  <div className="h-1 w-14 overflow-hidden rounded-full bg-white/[0.06]">
                    <div className={`h-full rounded-full ${confColor}`} style={{ width: `${vote.confidence}%` }} />
                  </div>
                  <span className="text-[12px] font-medium text-white/60">{vote.confidence}%</span>
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>
    </motion.div>
  );
}
