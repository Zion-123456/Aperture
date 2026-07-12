'use client';

import { motion } from 'framer-motion';
import { Newspaper, FileText, BarChart3, Globe } from 'lucide-react';

interface EvidenceReviewCardProps {
  newsAnalyzed: number;
  earningsReviewed: number;
  macroEventsConsidered: number;
  portfolioChecked: boolean;
  goalsReviewed: boolean;
  analyzedAt: string;
}

export default function EvidenceReviewCard({
  newsAnalyzed,
  earningsReviewed,
  macroEventsConsidered,
  portfolioChecked,
  goalsReviewed,
  analyzedAt,
}: EvidenceReviewCardProps) {
  const evidenceItems = [
    { icon: <Newspaper size={14} />, label: 'News articles analyzed', value: newsAnalyzed, color: 'text-accent-blue' },
    { icon: <FileText size={14} />, label: 'Earnings reports reviewed', value: earningsReviewed, color: 'text-accent-green' },
    { icon: <BarChart3 size={14} />, label: 'Macro events considered', value: macroEventsConsidered, color: 'text-accent-amber' },
    { icon: <Globe size={14} />, label: 'Portfolio checked', value: portfolioChecked ? 'Yes' : 'No', color: portfolioChecked ? 'text-accent-green' : 'text-muted' },
    { icon: <Globe size={14} />, label: 'Goals reviewed', value: goalsReviewed ? 'Yes' : 'No', color: goalsReviewed ? 'text-accent-green' : 'text-muted' },
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="aperture-card p-5 space-y-4"
    >
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-white/45">
            Evidence Reviewed
          </p>
          <p className="mt-1 text-[13px] text-white/55">
            Analysis completed at {analyzedAt}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
        {evidenceItems.map((item, index) => (
          <motion.div
            key={item.label}
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: index * 0.05, duration: 0.35 }}
            className="rounded-inner border border-white/[0.04] bg-white/[0.015] p-3 text-center space-y-1"
          >
            <div className={`mx-auto w-fit rounded-pill border border-white/[0.06] bg-white/[0.03] p-1.5 ${item.color}`}>
              {item.icon}
            </div>
            <p className="text-[18px] font-semibold tracking-[-0.02em] text-foreground">{typeof item.value === 'number' ? item.value.toLocaleString() : item.value}</p>
            <p className="text-[10px] leading-tight text-white/45">{item.label}</p>
          </motion.div>
        ))}
      </div>
    </motion.div>
  );
}
