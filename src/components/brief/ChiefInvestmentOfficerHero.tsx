'use client';

import { motion } from 'framer-motion';
import { Clock, ShieldCheck } from 'lucide-react';
import { PrimaryAction } from '@/lib/ui/briefHelpers';

const ACTION_STYLES: Record<PrimaryAction, { label: string; text: string; ring: string; chip: string }> = {
  BUY: { label: 'Buy', text: 'text-accent-green', ring: 'rgba(52,211,153,0.35)', chip: 'border-accent-green/30 bg-accent-green/10 text-accent-green' },
  HOLD: { label: 'Hold', text: 'text-accent-blue', ring: 'rgba(96,165,250,0.32)', chip: 'border-accent-blue/30 bg-accent-blue/10 text-accent-blue' },
  WAIT: { label: 'Wait', text: 'text-accent-amber', ring: 'rgba(251,191,36,0.32)', chip: 'border-accent-amber/30 bg-accent-amber/10 text-accent-amber' },
  WATCH: { label: 'Watch', text: 'text-accent-amber', ring: 'rgba(251,191,36,0.32)', chip: 'border-accent-amber/30 bg-accent-amber/10 text-accent-amber' },
  AVOID: { label: 'Avoid', text: 'text-accent-red', ring: 'rgba(248,113,113,0.35)', chip: 'border-accent-red/30 bg-accent-red/10 text-accent-red' },
};

interface ChiefInvestmentOfficerHeroProps {
  action: PrimaryAction;
  recommendation: string;
  readingTime: number;
  confidence: number;
  updatedAt?: string;
}

export default function ChiefInvestmentOfficerHero({
  action,
  recommendation,
  readingTime,
  confidence,
  updatedAt,
}: ChiefInvestmentOfficerHeroProps) {
  const style = ACTION_STYLES[action];

  return (
    <motion.section
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.55 }}
      className="recommendation-gradient rounded-card border border-white/[0.07] p-6 shadow-card sm:p-7"
    >
      <div className="flex items-center gap-2.5">
        <span className="flex h-8 w-8 items-center justify-center rounded-pill border border-white/10 bg-white/[0.04]">
          <ShieldCheck size={15} className="text-accent-blue" />
        </span>
        <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-white/45">
          Chief Investment Officer
        </p>
      </div>

      <h1 className="mt-4 font-editorial text-[clamp(26px,7vw,32px)] leading-[1.08] tracking-[-0.03em] text-foreground">
        If I were your Chief Investment Officer&hellip;
      </h1>

      <div className="mt-5 flex flex-wrap items-center gap-3">
        <span
          className={`rounded-pill border px-4 py-1.5 text-[15px] font-semibold tracking-[0.01em] ${style.chip}`}
        >
          {style.label}
        </span>
        <span className="text-[13px] text-white/55">
          {confidence}% <span className="text-white/35">confidence</span>
        </span>
      </div>

      <p className="mt-4 max-w-[42ch] text-[16px] leading-[1.6] tracking-[-0.01em] text-white/85">
        {recommendation}
      </p>

      <div className="mt-5 flex items-center gap-4 border-t border-white/[0.06] pt-4 text-[12px] text-white/45">
        <span className="inline-flex items-center gap-1.5">
          <Clock size={13} />
          {readingTime} min read
        </span>
        {updatedAt && (
          <span className="inline-flex items-center gap-1.5">
            <span className="h-1 w-1 rounded-full bg-white/25" />
            Updated {updatedAt}
          </span>
        )}
      </div>
    </motion.section>
  );
}
