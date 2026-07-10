'use client';

import { Check } from 'lucide-react';
import Card from '@/components/ui/Card';
import { motion } from 'framer-motion';

interface ResearchCompletedCardProps {
  newsArticles: number;
  earningsReports: number;
  macroEvents: number;
  portfolioChecked: boolean;
  goalsReviewed: boolean;
  analyzedAt: string;
}

const checklistItems = [
  { key: 'news', label: (n: number) => `${n} News Articles` },
  { key: 'earnings', label: (n: number) => `${n} Earnings Reports` },
  { key: 'macro', label: (n: number) => `${n} Macro Events` },
  { key: 'portfolio', label: () => 'Portfolio Checked' },
  { key: 'goals', label: () => 'Goals Reviewed' },
] as const;

export default function ResearchCompletedCard({
  newsArticles,
  earningsReports,
  macroEvents,
  portfolioChecked,
  goalsReviewed,
  analyzedAt,
}: ResearchCompletedCardProps) {
  const items = [
    { key: 'news', label: checklistItems[0].label(newsArticles), visible: newsArticles > 0 },
    { key: 'earnings', label: checklistItems[1].label(earningsReports), visible: earningsReports > 0 },
    { key: 'macro', label: checklistItems[2].label(macroEvents), visible: macroEvents > 0 },
    { key: 'portfolio', label: checklistItems[3].label(), visible: portfolioChecked },
    { key: 'goals', label: checklistItems[4].label(), visible: goalsReviewed },
  ].filter((item) => item.visible);

  return (
    <Card className="p-6">
      <h3 className="mb-5 text-section-title text-foreground">Research Completed</h3>
      <ul className="space-y-3">
        {items.map((item, idx) => {
          return (
            <motion.li
              key={item.key}
              initial={{ opacity: 0, x: -8 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.1 + idx * 0.08, duration: 0.35 }}
              className="flex items-start gap-3"
            >
              <div className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-accent-green/20 bg-accent-green/10">
                <Check size={12} className="text-accent-green" strokeWidth={2.5} />
              </div>
              <span className="text-[13px] leading-snug text-white/72">{item.label}</span>
            </motion.li>
          );
        })}
      </ul>
      <p className="mt-5 text-[12px] text-muted-foreground">Analyzed at {analyzedAt}</p>
    </Card>
  );
}
