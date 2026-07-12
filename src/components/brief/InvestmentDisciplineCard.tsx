'use client';

import { motion } from 'framer-motion';
import { Gauge, HeartHandshake, Scale, ShieldCheck, TrendingUp } from 'lucide-react';
import { DisciplineStats } from '@/lib/ui/cioDerive';

interface InvestmentDisciplineCardProps {
  stats: DisciplineStats;
}

const METRICS: {
  key: keyof DisciplineStats;
  label: string;
  icon: React.ReactNode;
  suffix: string;
  describe: (v: number) => string;
}[] = [
  {
    key: 'consistency',
    label: 'Consistency',
    icon: <TrendingUp size={14} />,
    suffix: '%',
    describe: (v) => (v >= 80 ? 'Sticking to the plan' : v >= 60 ? 'Mostly on plan' : 'Off plan lately'),
  },
  {
    key: 'diversification',
    label: 'Diversification',
    icon: <Scale size={14} />,
    suffix: '%',
    describe: (v) => (v >= 75 ? 'Well spread' : v >= 55 ? 'Adequately spread' : 'Concentrated'),
  },
  {
    key: 'emotionalAvoided',
    label: 'Emotional trades avoided',
    icon: <HeartHandshake size={14} />,
    suffix: '',
    describe: (v) => (v >= 3 ? 'This week' : 'This week'),
  },
  {
    key: 'strategyAdherence',
    label: 'Strategy adherence',
    icon: <ShieldCheck size={14} />,
    suffix: '%',
    describe: (v) => (v >= 80 ? 'Aligned to mandate' : v >= 60 ? 'Largely aligned' : 'Drifting'),
  },
];

export default function InvestmentDisciplineCard({ stats }: InvestmentDisciplineCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="aperture-card p-6 space-y-5"
    >
      <div className="flex items-center gap-2.5">
        <Gauge size={16} className="text-accent-blue" />
        <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-white/45">
          Investment Discipline
        </p>
      </div>
      <p className="text-[12px] leading-relaxed text-white/45">
        We track your process, not just your returns.
      </p>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {METRICS.map((metric, index) => {
          const raw = stats[metric.key];
          const value = metric.suffix === '' ? raw : Math.round(raw);
          const barValue = metric.suffix === '' ? Math.min(100, raw * 25) : raw;
          const barColor =
            barValue >= 75 ? 'bg-accent-green' : barValue >= 55 ? 'bg-accent-amber' : 'bg-accent-red';

          return (
            <motion.div
              key={metric.key}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.06, duration: 0.4 }}
              className="rounded-inner border border-white/[0.05] bg-white/[0.02] p-4 space-y-2.5"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-[12px] text-white/55">
                  <span className="text-white/40">{metric.icon}</span>
                  {metric.label}
                </span>
                <span className="text-[16px] font-semibold tracking-[-0.02em] text-foreground">
                  {value}
                  {metric.suffix}
                </span>
              </div>
              <div className="h-1.5 w-full rounded-full bg-white/[0.05]">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${Math.max(6, barValue)}%` }}
                  transition={{ delay: index * 0.06 + 0.2, duration: 0.6, ease: 'easeOut' }}
                  className={`h-full rounded-full ${barColor}`}
                />
              </div>
              <p className="text-[11px] text-white/40">{metric.describe(raw)}</p>
            </motion.div>
          );
        })}
      </div>
    </motion.div>
  );
}
