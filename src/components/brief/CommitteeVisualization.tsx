'use client';

import { motion } from 'framer-motion';
import { CheckCircle2, XCircle, MinusCircle, TrendingUp, TrendingDown, Shield } from 'lucide-react';
import { CommitteeVote, CommitteeMember } from '@/types/intelligence';

const COMMITTEE_MEMBERS: { id: CommitteeMember; name: string; role: string; icon: React.ReactNode }[] = [
  { id: 'VALUE_INVESTOR', name: 'Value Investor', role: 'Margin of Safety', icon: <Shield size={16} /> },
  { id: 'GROWTH_INVESTOR', name: 'Growth Investor', role: ' Upside Potential', icon: <TrendingUp size={16} /> },
  { id: 'MOMENTUM_TRADER', name: 'Momentum Trader', role: 'Technical Direction', icon: <TrendingUp size={16} /> },
  { id: 'DEFENSIVE_INVESTOR', name: 'Defensive Investor', role: 'Risk Guard', icon: <Shield size={16} /> },
  { id: 'MACRO_ECONOMIST', name: 'Macro Economist', role: 'Macro Environment', icon: <TrendingDown size={16} /> },
];

const ACTION_COLORS: Record<string, string> = {
  BUY: 'text-accent-green border-accent-green/30 bg-accent-green/10',
  SELL: 'text-accent-red border-accent-red/30 bg-accent-red/10',
  HOLD: 'text-accent-blue border-accent-blue/30 bg-accent-blue/10',
  WAIT: 'text-accent-amber border-accent-amber/30 bg-accent-amber/10',
  AVOID: 'text-accent-red border-accent-red/30 bg-accent-red/10',
  WATCH: 'text-accent-amber border-accent-amber/30 bg-accent-amber/10',
  REBALANCE: 'text-accent-blue border-accent-blue/30 bg-accent-blue/10',
};

export default function CommitteeVisualization({ votes, consensusLevel }: { votes: CommitteeVote[]; consensusLevel: string }) {
  const actionCounts = votes.reduce((acc, vote) => {
    acc[vote.actionType] = (acc[vote.actionType] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const winningAction = Object.entries(actionCounts).sort((a, b) => b[1] - a[1])[0]?.[0] || 'WAIT';

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="aperture-card p-6 space-y-5"
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-white/45">
            Investment Committee
          </p>
          <h3 className="mt-1 text-[20px] font-semibold tracking-[-0.02em] text-foreground">
            How the committee voted
          </h3>
        </div>
        <div className="rounded-pill border border-white/[0.06] bg-white/[0.03] px-3 py-1.5 text-[12px] font-medium text-white/72">
          {consensusLevel?.toUpperCase()} CONSENSUS
        </div>
      </div>

      <div className="grid gap-2.5">
        {votes.map((vote, index) => {
          const member = COMMITTEE_MEMBERS.find(m => m.id === vote.member) || COMMITTEE_MEMBERS[0];
          const actionColor = ACTION_COLORS[vote.actionType] || ACTION_COLORS.WAIT;
          const isWinner = vote.actionType === winningAction;

          return (
            <motion.div
              key={vote.member}
              initial={{ opacity: 0, x: -12 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.08, duration: 0.4 }}
              className={`rounded-inner border p-4 transition-colors ${
                isWinner
                  ? 'border-white/[0.12] bg-white/[0.04]'
                  : 'border-white/[0.04] bg-white/[0.015]'
              }`}
            >
              <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                <div className="flex items-start gap-3">
                  <div className={`mt-0.5 rounded-pill border px-2 py-1 ${actionColor}`}>
                    {member.icon}
                  </div>
                  <div>
                    <p className="text-[14px] font-semibold text-foreground">{member.name}</p>
                    <p className="text-[11px] text-white/48">{member.role}</p>
                  </div>
                </div>
                <div className={`self-start rounded-pill border px-2.5 py-1 text-[11px] font-semibold ${actionColor}`}>
                  {vote.actionType}
                  {isWinner && ' ✓'}
                </div>
              </div>

              <div className="mt-3 space-y-2">
                <p className="text-[13px] leading-[1.65] text-white/70">{vote.reasoning}</p>

                <div className="flex flex-wrap gap-1.5">
                  {vote.supportingEvidence?.slice(0, 3).map((evidence, i) => (
                    <span
                      key={i}
                      className="rounded-pill border border-white/[0.04] bg-white/[0.02] px-2 py-0.5 text-[11px] text-white/55"
                    >
                      {evidence}
                    </span>
                  ))}
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>
    </motion.div>
  );
}
