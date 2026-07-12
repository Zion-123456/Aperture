'use client';

import { motion } from 'framer-motion';
import { Radio, Target } from 'lucide-react';

export interface MarketExplanation {
  title: string;
  whyItMatters: string;
  whyToPortfolio: string;
  holdingsAffected: string[];
  whatToDo: string;
}

interface MarketPulseCardProps {
  summary?: string;
  explanations: MarketExplanation[];
}

const QUESTIONS = [
  { key: 'whyItMatters', label: 'Why it matters' },
  { key: 'whyToPortfolio', label: 'Why it matters to your portfolio' },
  { key: 'whatToDo', label: 'What you should do' },
] as const;

export default function MarketPulseCard({ summary, explanations }: MarketPulseCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="aperture-card p-6 space-y-5"
    >
      <div className="flex items-center gap-2.5">
        <Radio size={16} className="text-accent-blue" />
        <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-white/45">
          What Happened
        </p>
      </div>

      {summary && (
        <p className="text-[15px] leading-[1.65] tracking-[-0.01em] text-white/80">{summary}</p>
      )}

      <div className="space-y-4">
        {explanations.map((item, index) => (
          <motion.div
            key={index}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.07, duration: 0.4 }}
            className="rounded-inner border border-white/[0.05] bg-white/[0.02] p-4 space-y-3"
          >
            <p className="text-[14px] font-semibold text-foreground">{item.title}</p>

            <div className="space-y-2.5">
              {QUESTIONS.map((q) => (
                <div key={q.key} className="grid grid-cols-[auto,1fr] gap-x-3 gap-y-1">
                  <span className="mt-0.5 inline-flex h-fit items-center gap-1 rounded-pill border border-white/[0.06] bg-white/[0.03] px-2 py-0.5 text-[10px] font-medium uppercase tracking-[0.08em] text-white/45">
                    {q.label}
                  </span>
                  <p className="text-[13px] leading-[1.6] text-white/70">{item[q.key]}</p>
                </div>
              ))}

              <div className="grid grid-cols-[auto,1fr] gap-x-3 gap-y-1">
                <span className="mt-0.5 inline-flex h-fit items-center gap-1 rounded-pill border border-white/[0.06] bg-white/[0.03] px-2 py-0.5 text-[10px] font-medium uppercase tracking-[0.08em] text-white/45">
                  Holdings
                </span>
                <div className="flex flex-wrap items-center gap-1.5">
                  {item.holdingsAffected.length > 0 ? (
                    item.holdingsAffected.map((t) => (
                      <span
                        key={t}
                        className="rounded-pill border border-accent-blue/20 bg-accent-blue/[0.06] px-2 py-0.5 text-[11px] font-medium text-accent-blue"
                      >
                        {t}
                      </span>
                    ))
                  ) : (
                    <span className="text-[13px] text-white/50">None directly exposed</span>
                  )}
                </div>
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      {explanations.length === 0 && (
        <div className="rounded-inner border border-white/[0.05] bg-white/[0.02] p-4">
          <div className="flex items-center gap-2 text-[13px] text-white/65">
            <Target size={14} className="text-accent-green" />
            No market shocks require action today. Focus stays on execution, not reaction.
          </div>
        </div>
      )}
    </motion.div>
  );
}
