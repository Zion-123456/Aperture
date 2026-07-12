'use client';

import { motion } from 'framer-motion';
import { Check, Clock, Sparkles } from 'lucide-react';

interface EvidenceReviewCardProps {
  financialFilings: number;
  analystReports: number;
  newsArticles: number;
  macroEvents: number;
  portfolioChecked: boolean;
  goalsReviewed: boolean;
  analyzedAt: string;
  timeSavedHours: number;
}

export default function EvidenceReviewCard({
  financialFilings,
  analystReports,
  newsArticles,
  macroEvents,
  portfolioChecked,
  goalsReviewed,
  analyzedAt,
  timeSavedHours,
}: EvidenceReviewCardProps) {
  const items = [
    { label: 'financial filings reviewed', value: financialFilings },
    { label: 'analyst reports analyzed', value: analystReports },
    { label: 'news articles processed', value: newsArticles },
    { label: 'macro events evaluated', value: macroEvents },
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="aperture-card p-6 space-y-5"
    >
      <div className="flex items-center gap-2.5">
        <Sparkles size={16} className="text-accent-blue" />
        <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-white/45">
          Research Completed
        </p>
      </div>

      <div className="space-y-2.5">
        {items.map((item, index) => (
          <motion.div
            key={item.label}
            initial={{ opacity: 0, x: -8 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: index * 0.06, duration: 0.35 }}
            className="flex items-center gap-3"
          >
            <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-pill bg-accent-green/12 text-accent-green">
              <Check size={13} strokeWidth={2.5} />
            </span>
            <p className="text-[13px] leading-tight text-white/75">
              <span className="font-semibold text-foreground">{item.value.toLocaleString()}</span>{' '}
              {item.label}
            </p>
          </motion.div>
        ))}
        {portfolioChecked && (
          <motion.div
            initial={{ opacity: 0, x: -8 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.24, duration: 0.35 }}
            className="flex items-center gap-3"
          >
            <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-pill bg-accent-green/12 text-accent-green">
              <Check size={13} strokeWidth={2.5} />
            </span>
            <p className="text-[13px] leading-tight text-white/75">
              <span className="font-semibold text-foreground">Your portfolio &amp; goals</span> reviewed
            </p>
          </motion.div>
        )}
      </div>

      <div className="flex items-center gap-3 rounded-inner border border-accent-blue/15 bg-accent-blue/[0.06] p-4">
        <Clock size={18} className="shrink-0 text-accent-blue" />
        <p className="text-[13px] leading-snug text-white/80">
          Estimated research time saved:{' '}
          <span className="font-semibold text-foreground">{timeSavedHours} hours</span> this morning.
        </p>
      </div>

      <p className="text-[11px] text-white/35">Analysis completed at {analyzedAt}</p>
    </motion.div>
  );
}
