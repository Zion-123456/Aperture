'use client';

import { motion } from 'framer-motion';
import { Asset } from '@/types/database';

interface PortfolioHealthProps {
  assets: Asset[];
  watchlistTickers: string[];
  portfolioSummary?: string;
}

export default function PortfolioHealth({
  assets,
  watchlistTickers,
  portfolioSummary,
}: PortfolioHealthProps) {
  const watched = assets.filter((a) => watchlistTickers.includes(a.ticker));
  const avgChange =
    watched.length > 0
      ? watched.reduce((sum, a) => sum + a.change, 0) / watched.length
      : 0;

  const techExposure = watched.filter((a) =>
    ['Technology', 'Semiconductors'].includes(a.sector)
  ).length;
  const techPct = watched.length > 0 ? Math.round((techExposure / watched.length) * 100) : 0;

  const isHealthy = avgChange >= -1;

  return (
    <motion.header
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-3"
    >
      <p className="text-[12px] font-medium uppercase tracking-[0.18em] text-white/45">
        Portfolio Review
      </p>
      <h1 className="text-[34px] font-semibold leading-[1.02] tracking-[-0.05em] text-foreground">
        Your Portfolio is {isHealthy ? 'Healthy' : 'Under Review'}.
      </h1>
      <p className="max-w-[34ch] text-sm leading-relaxed text-muted">
        {portfolioSummary ||
          `Technology exposure at ${techPct}%. ${watched.length} positions tracked across ${new Set(watched.map((a) => a.sector)).size} sectors.`}
      </p>
      <div className="flex flex-wrap gap-2 pt-1">
        <div className="rounded-pill border border-white/[0.08] bg-white/[0.03] px-3 py-1.5 text-[12px] font-medium text-white/70">
          {watched.length} tracked positions
        </div>
        <div className="rounded-pill border border-white/[0.08] bg-white/[0.03] px-3 py-1.5 text-[12px] font-medium text-white/70">
          {avgChange >= 0 ? '+' : ''}
          {avgChange.toFixed(1)}% average move
        </div>
      </div>
    </motion.header>
  );
}
