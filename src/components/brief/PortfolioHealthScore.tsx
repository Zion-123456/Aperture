'use client';

import { motion } from 'framer-motion';
import { TrendingUp, AlertTriangle, Target } from 'lucide-react';

interface PortfolioHealthScoreProps {
  score: number;
  label: string;
  dailyChange: number;
  totalValue: number;
  riskLevel: 'LOW' | 'MEDIUM' | 'HIGH';
}

export default function PortfolioHealthScore({
  score,
  label,
  dailyChange,
  totalValue,
  riskLevel,
}: PortfolioHealthScoreProps) {
  const circumference = 2 * Math.PI * 54;
  const strokeDashoffset = circumference - (score / 100) * circumference;

  const riskColor = riskLevel === 'HIGH' ? 'text-accent-red' : riskLevel === 'MEDIUM' ? 'text-accent-amber' : 'text-accent-green';
  const strokeColor = riskLevel === 'HIGH' ? '#F87171' : riskLevel === 'MEDIUM' ? '#FBBF24' : '#34D399';

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="aperture-card p-6"
    >
      <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-5">
          <div className="relative h-[120px] w-[120px] shrink-0">
            <svg className="h-full w-full -rotate-90" viewBox="0 0 120 120">
              <circle
                cx="60"
                cy="60"
                r="54"
                fill="none"
                stroke="rgba(255,255,255,0.06)"
                strokeWidth="8"
              />
              <motion.circle
                cx="60"
                cy="60"
                r="54"
                fill="none"
                stroke={strokeColor}
                strokeWidth="8"
                strokeLinecap="round"
                strokeDasharray={circumference}
                initial={{ strokeDashoffset: circumference }}
                animate={{ strokeDashoffset }}
                transition={{ duration: 1.2, ease: 'easeOut' }}
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-[32px] font-bold tracking-[-0.04em] text-foreground">{score}</span>
              <span className="text-[10px] font-medium uppercase tracking-[0.14em] text-white/45">Health</span>
            </div>
          </div>

          <div className="space-y-2">
            <p className="text-[14px] font-semibold text-foreground">{label}</p>
            <div className="flex items-center gap-1.5 text-[12px] text-white/55">
              <TrendingUp size={13} className={dailyChange >= 0 ? 'text-accent-green' : 'text-accent-red'} />
              <span className={dailyChange >= 0 ? 'text-accent-green' : 'text-accent-red'}>
                {dailyChange >= 0 ? '+' : ''}{dailyChange.toFixed(2)}% today
              </span>
            </div>
            <p className="text-[12px] text-white/48">
              {totalValue >= 1000000
                ? `$${(totalValue / 1000000).toFixed(2)}M`
                : totalValue >= 1000
                ? `$${(totalValue / 1000).toFixed(1)}K`
                : `$${totalValue.toFixed(0)}`}{' '}
              total value
            </p>
          </div>
        </div>

        <div className={`flex items-center gap-2 rounded-pill border px-3 py-1.5 text-[12px] font-semibold ${
          riskLevel === 'HIGH'
            ? 'border-accent-red/20 bg-accent-red/10 text-accent-red'
            : riskLevel === 'MEDIUM'
            ? 'border-accent-amber/20 bg-accent-amber/10 text-accent-amber'
            : 'border-accent-green/20 bg-accent-green/10 text-accent-green'
        }`}>
          <AlertTriangle size={13} />
          {riskLevel} RISK
        </div>
      </div>
    </motion.div>
  );
}
