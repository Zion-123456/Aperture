'use client';

import { motion } from 'framer-motion';
import { LensOutput } from '@/types/database';
import { Shield, TrendingUp, Globe, ShieldCheck, Zap } from 'lucide-react';
import Card from '@/components/ui/Card';
import { cn } from '@/lib/ui/cn';

const lensConfig: Record<
  string,
  { icon: typeof Shield; title: string; color: string }
> = {
  value: { icon: Shield, title: 'Value Investor', color: 'text-accent-green' },
  growth: { icon: TrendingUp, title: 'Growth Investor', color: 'text-accent-blue' },
  africa: { icon: Globe, title: 'Macro Economist', color: 'text-accent-amber' },
  defensive: { icon: ShieldCheck, title: 'Defensive Investor', color: 'text-purple-400' },
  momentum: { icon: Zap, title: 'Momentum Trader', color: 'text-rose-400' },
};

interface InvestmentCommitteeProps {
  lenses: LensOutput[];
}

export default function InvestmentCommittee({ lenses }: InvestmentCommitteeProps) {
  const displayLenses = lenses.length > 0 ? lenses : [];

  return (
    <section>
      <h3 className="mb-4 px-1 text-section-title text-foreground">Investment Committee</h3>
      <div className="space-y-3">
        {displayLenses.map((lens, idx) => {
          const config = lensConfig[lens.lens_id] || lensConfig.value;
          const Icon = config.icon;
          const sentimentLabel =
            lens.sentiment === 'bullish'
              ? 'Supports'
              : lens.sentiment === 'bearish'
                ? 'Cautious'
                : 'Balanced';

          return (
            <motion.div
              key={lens.id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.08 }}
            >
              <Card className="p-5" hover>
                <div className="flex gap-4">
                  <div
                    className={cn(
                      'flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-white/[0.06] bg-white/[0.04]',
                      config.color
                    )}
                  >
                    <Icon size={18} strokeWidth={1.5} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="mb-2 flex flex-col gap-2 min-[360px]:flex-row min-[360px]:items-center min-[360px]:justify-between">
                      <h4 className="text-sm font-semibold text-foreground">{config.title}</h4>
                      <span className="self-start rounded-pill border border-white/[0.06] bg-white/[0.03] px-2.5 py-1 text-[10px] font-semibold text-white/60">
                        {sentimentLabel}
                      </span>
                    </div>
                    <p className="text-[13px] leading-[1.6] text-white/66">
                      {lens.analysis_text.slice(0, 120)}
                      {lens.analysis_text.length > 120 ? '…' : ''}
                    </p>
                  </div>
                </div>
              </Card>
            </motion.div>
          );
        })}
      </div>
    </section>
  );
}
