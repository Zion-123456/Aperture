'use client';

import { motion } from 'framer-motion';
import { ConfidenceBreakdown } from '@/types/intelligence';

const CATEGORY_LABELS: Record<keyof ConfidenceBreakdown, string> = {
  portfolio: 'Portfolio Fit',
  marketData: 'Market Data',
  macro: 'Macro Environment',
  valuation: 'Valuation',
  earnings: 'Earnings Quality',
};

const CATEGORY_DESCRIPTIONS: Record<keyof ConfidenceBreakdown, string> = {
  portfolio: 'How well this aligns with your holdings and goals',
  marketData: 'Quality and freshness of market signals',
  macro: 'Macroeconomic tailwinds or headwinds',
  valuation: 'Current valuation vs historical averages',
  earnings: 'Earnings trajectory and sentiment',
};

export default function ConfidenceBreakdownCard({ breakdown }: { breakdown: ConfidenceBreakdown }) {
  const entries = Object.entries(breakdown) as [keyof ConfidenceBreakdown, number][];

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="aperture-card p-6 space-y-5"
    >
      <div>
        <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-white/45">
          Confidence Breakdown
        </p>
        <h3 className="mt-1 text-[20px] font-semibold tracking-[-0.02em] text-foreground">
          Why we are confident (and where we are not)
        </h3>
      </div>

      <div className="space-y-4">
        {entries.map(([key, value], index) => {
          const percentage = Math.min(100, Math.max(0, value));
          const barColor = percentage >= 80 ? 'bg-accent-green' : percentage >= 60 ? 'bg-accent-amber' : 'bg-accent-red';

          return (
            <motion.div
              key={key}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.06, duration: 0.4 }}
              className="space-y-1.5"
            >
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-[13px] font-semibold text-foreground">{CATEGORY_LABELS[key]}</p>
                  <p className="text-[11px] text-white/48">{CATEGORY_DESCRIPTIONS[key]}</p>
                </div>
                <span className="text-[13px] font-semibold text-foreground">{percentage}%</span>
              </div>
              <div className="h-1.5 w-full rounded-full bg-white/[0.04]">
                <motion.div
                  initial={{ scaleX: 0 }}
                  animate={{ scaleX: 1 }}
                  transition={{ delay: index * 0.06 + 0.2, duration: 0.6, ease: 'easeOut' }}
                  className={`h-full rounded-full origin-left ${barColor}`}
                  style={{ width: `${percentage}%` }}
                />
              </div>
            </motion.div>
          );
        })}
      </div>
    </motion.div>
  );
}
