'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { Recommendation } from '@/types/database';
import { cn } from '@/lib/ui/cn';

interface ThoughtProcessGraphProps {
  primaryAction: string;
  recommendations: Recommendation[];
  rationale: string;
  confidence: number;
}

const actionColors: Record<string, string> = {
  buy: 'border-accent-green/40 bg-accent-green/10 text-accent-green',
  wait: 'border-accent-green/35 bg-accent-green/10 text-accent-green',
  hold: 'border-accent-blue/40 bg-accent-blue/10 text-accent-blue',
  watch: 'border-accent-amber/40 bg-accent-amber/10 text-accent-amber',
  avoid: 'border-accent-red/40 bg-accent-red/10 text-accent-red',
};

export default function ThoughtProcessGraph({
  primaryAction,
  recommendations,
  rationale,
  confidence,
}: ThoughtProcessGraphProps) {
  const normalizedPrimary = primaryAction.toLowerCase();
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [containerWidth, setContainerWidth] = useState(320);

  useEffect(() => {
    const node = containerRef.current;
    if (!node) return;

    const updateWidth = () => {
      setContainerWidth(node.clientWidth || 320);
    };

    updateWidth();

    const resizeObserver = new ResizeObserver(() => updateWidth());
    resizeObserver.observe(node);

    return () => {
      resizeObserver.disconnect();
    };
  }, []);

  const { topRejected, rankedRecommendations, evidenceCards } = useMemo(() => {
    const selected =
      recommendations.find((rec) => rec.action_type === normalizedPrimary) || recommendations[0];
    const rejected =
      recommendations.find(
        (rec) =>
          rec.action_type !== normalizedPrimary &&
          (rec.action_type === 'buy' || rec.action_type === 'avoid' || rec.action_type === 'watch')
      ) || recommendations.find((rec) => rec.action_type !== normalizedPrimary);

    return {
      topRejected: rejected,
      rankedRecommendations: [selected, ...recommendations.filter((rec) => rec.id !== selected?.id)]
        .filter(Boolean)
        .slice(0, 3) as Recommendation[],
      evidenceCards: [
        {
          title: 'Current Recommendation',
          chip: primaryAction.toUpperCase(),
          chipClass: actionColors[normalizedPrimary] || actionColors.wait,
          text: rationale,
        },
        ...(rejected
          ? [
              {
                title: 'Rejected Recommendation',
                chip: rejected.action_type.toUpperCase(),
                chipClass: actionColors[rejected.action_type] || actionColors.avoid,
                text: rejected.rationale,
              },
            ]
          : []),
      ],
    };
  }, [normalizedPrimary, primaryAction, rationale, recommendations]);

  const graphScale = Math.min(containerWidth / 320, 1);

  return (
    <div className="space-y-4">
      <div className="aperture-card p-5">
        <div className="mb-5 flex items-start justify-between gap-4">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-white/42">
              Investments Considered
            </p>
            <p className="mt-2 text-sm text-white/64">
              {Math.max(recommendations.length, 1)} paths evaluated across current signals.
            </p>
          </div>
          <div className="rounded-pill border border-white/[0.08] bg-white/[0.03] px-3 py-1.5 text-[12px] font-semibold text-white/72">
            {confidence}% confidence
          </div>
        </div>

        <div ref={containerRef} className="mx-auto w-full max-w-[320px]">
          <div className="relative overflow-visible" style={{ height: `${330 * graphScale}px` }}>
            <div
              className="absolute left-1/2 top-0 h-[330px] w-[320px] -translate-x-1/2 origin-top"
              style={{ transform: `translateX(-50%) scale(${graphScale})` }}
            >
              <svg
                aria-hidden="true"
                viewBox="0 0 320 330"
                className="absolute inset-0 h-full w-full overflow-visible"
              >
                <motion.path
                  d="M160 58 L160 126"
                  stroke="rgba(255,255,255,0.14)"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  fill="none"
                  initial={{ pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{ duration: 0.55, ease: 'easeOut' }}
                />
                {topRejected && (
                  <>
                    <motion.path
                      d="M160 92 C195 92 214 98 242 116"
                      stroke="rgba(116,175,255,0.22)"
                      strokeWidth="1.5"
                      strokeLinecap="round"
                      fill="none"
                      initial={{ pathLength: 0 }}
                      animate={{ pathLength: 1 }}
                      transition={{ delay: 0.28, duration: 0.6, ease: 'easeOut' }}
                    />
                    <motion.path
                      d="M242 152 C242 178 226 196 198 212"
                      stroke="rgba(248,113,113,0.28)"
                      strokeWidth="1.5"
                      strokeLinecap="round"
                      fill="none"
                      initial={{ pathLength: 0 }}
                      animate={{ pathLength: 1 }}
                      transition={{ delay: 0.56, duration: 0.6, ease: 'easeOut' }}
                    />
                  </>
                )}
                <motion.path
                  d="M160 162 L160 224"
                  stroke="rgba(106,214,162,0.28)"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  fill="none"
                  initial={{ pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{ delay: 0.46, duration: 0.55, ease: 'easeOut' }}
                />
              </svg>

              <motion.div
                initial={{ opacity: 0, scale: 0.92 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.45 }}
                className="absolute left-1/2 top-0 -translate-x-1/2 rounded-inner border border-white/[0.08] bg-white/[0.03] px-4 py-3 text-center"
              >
                <p className="text-[11px] uppercase tracking-[0.16em] text-white/42">Investments</p>
                <p className="mt-1 text-sm font-semibold text-foreground">Considered</p>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.18, duration: 0.45 }}
                className={cn(
                  'absolute left-1/2 top-[84px] -translate-x-1/2 rounded-pill border px-5 py-2 text-center text-sm font-semibold',
                  actionColors[normalizedPrimary] || actionColors.wait
                )}
              >
                {primaryAction.toUpperCase()}
              </motion.div>

              {topRejected && (
                <>
                  <motion.div
                    initial={{ opacity: 0, x: 12 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.4, duration: 0.45 }}
                    className={cn(
                      'absolute right-0 top-[96px] rounded-pill border px-4 py-2 text-sm font-semibold',
                      actionColors[topRejected.action_type] || actionColors.avoid
                    )}
                  >
                    {topRejected.asset_id} {topRejected.action_type.toUpperCase()}
                  </motion.div>

                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.68, duration: 0.45 }}
                    className="absolute right-0 top-[176px] w-[134px] rounded-inner border border-white/[0.06] bg-white/[0.025] p-3"
                  >
                    <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-accent-red">
                      Rejected
                    </p>
                    <p className="mt-2 text-[12px] leading-[1.55] text-white/66">{topRejected.rationale}</p>
                  </motion.div>
                </>
              )}

              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.8, duration: 0.45 }}
                className="absolute left-1/2 top-[224px] w-[188px] -translate-x-1/2 rounded-inner border border-white/[0.06] bg-white/[0.025] p-4"
              >
                <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-white/42">
                  Reason
                </p>
                <p className="mt-2 text-[13px] leading-[1.6] text-white/68">{rationale}</p>
              </motion.div>
            </div>
          </div>
        </div>

        <div className="hairline-divider mt-4 pt-4">
          <h4 className="mb-3 text-sm font-semibold text-foreground">Highest-Ranked Recommendations</h4>
          <div className="space-y-2">
            {rankedRecommendations.map((rec, index) => {
              const chipClass = actionColors[rec.action_type] || actionColors.wait;
              return (
                <div
                  key={rec.id}
                  className="flex items-start justify-between gap-3 rounded-inner border border-white/[0.04] bg-white/[0.02] px-4 py-3"
                >
                  <div className="min-w-0">
                    <p className="text-[13px] font-semibold text-foreground">
                      {index === 0 ? `${primaryAction.toUpperCase()} won` : rec.asset_id}
                    </p>
                    <p className="mt-1 text-[12px] leading-[1.55] text-white/60">{rec.rationale}</p>
                  </div>
                  <span className={cn('rounded-pill border px-2.5 py-1 text-[11px] font-semibold', chipClass)}>
                    {index === 0 ? 'Selected' : rec.action_type.toUpperCase()}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <div className="grid gap-3">
        {evidenceCards.map((card, index) => (
          <motion.div
            key={card.title}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.12 + index * 0.08, duration: 0.4 }}
            className="aperture-card p-5"
          >
            <div className="mb-3 flex items-center justify-between gap-3">
              <h4 className="text-sm font-semibold text-foreground">{card.title}</h4>
              <span className={cn('rounded-pill border px-2.5 py-1 text-[11px] font-semibold', card.chipClass)}>
                {card.chip}
              </span>
            </div>
            <p className="text-[13px] leading-[1.65] text-white/66">{card.text}</p>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
