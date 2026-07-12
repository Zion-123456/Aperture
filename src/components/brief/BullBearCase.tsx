'use client';

import { motion } from 'framer-motion';
import { TrendingUp, TrendingDown, Lightbulb } from 'lucide-react';

interface BullBearCaseProps {
  bullCase: string;
  bearCase: string;
  bullConfidence?: number;
  bearConfidence?: number;
}

export default function BullBearCase({ bullCase, bearCase, bullConfidence = 65, bearConfidence = 35 }: BullBearCaseProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="aperture-card p-6 space-y-5"
    >
      <div className="flex items-center gap-2">
        <Lightbulb size={16} className="text-accent-amber" />
        <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-white/45">
          Both Sides of the Trade
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-inner border border-accent-green/15 bg-accent-green/[0.04] p-5 space-y-3">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <TrendingUp size={16} className="text-accent-green" />
              <h4 className="text-[15px] font-semibold text-accent-green">Bull Case</h4>
            </div>
            <span className="rounded-pill border border-accent-green/20 bg-accent-green/10 px-2 py-0.5 text-[11px] font-semibold text-accent-green">
              {bullConfidence}% confidence
            </span>
          </div>
          <p className="text-[13px] leading-[1.7] text-white/70">{bullCase}</p>
        </div>

        <div className="rounded-inner border border-accent-red/15 bg-accent-red/[0.04] p-5 space-y-3">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <TrendingDown size={16} className="text-accent-red" />
              <h4 className="text-[15px] font-semibold text-accent-red">Bear Case</h4>
            </div>
            <span className="rounded-pill border border-accent-red/20 bg-accent-red/10 px-2 py-0.5 text-[11px] font-semibold text-accent-red">
              {bearConfidence}% confidence
            </span>
          </div>
          <p className="text-[13px] leading-[1.7] text-white/70">{bearCase}</p>
        </div>
      </div>
    </motion.div>
  );
}
