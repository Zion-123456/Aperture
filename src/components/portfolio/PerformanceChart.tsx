'use client';

import { useMemo } from 'react';
import { motion } from 'framer-motion';
import { Asset } from '@/types/database';
import Card from '@/components/ui/Card';

interface PerformanceChartProps {
  assets: Asset[];
  watchlistTickers: string[];
}

export default function PerformanceChart({ assets, watchlistTickers }: PerformanceChartProps) {
  const avgChange = useMemo(() => {
    const watched = assets.filter((a) => watchlistTickers.includes(a.ticker));
    return watched.length > 0
      ? watched.reduce((sum, a) => sum + a.change, 0) / watched.length
      : 0;
  }, [assets, watchlistTickers]);

  const points = [0.3, 0.35, 0.32, 0.4, 0.38, 0.45, 0.42, 0.5, 0.48, 0.55, 0.52, 0.58 + avgChange * 0.02];
  const width = 140;
  const height = 80;
  const padding = 4;

  const max = Math.max(...points);
  const min = Math.min(...points);
  const range = max - min || 1;

  const coords = points.map((p, i) => {
    const x = padding + (i / (points.length - 1)) * (width - padding * 2);
    const y = height - padding - ((p - min) / range) * (height - padding * 2);
    return { x, y };
  });

  const linePath = coords.map((c, i) => `${i === 0 ? 'M' : 'L'} ${c.x} ${c.y}`).join(' ');
  const areaPath = `${linePath} L ${coords[coords.length - 1].x} ${height} L ${coords[0].x} ${height} Z`;

  const isPositive = avgChange >= 0;

  return (
    <Card className="flex min-h-[250px] flex-col p-5">
      <p className="text-[12px] font-medium text-white/54">Performance Graph</p>
      <p className={`mb-3 mt-1 text-lg font-bold ${isPositive ? 'text-accent-green' : 'text-accent-red'}`}>
        {isPositive ? '+' : ''}{avgChange.toFixed(1)}%
      </p>
      <div className="rounded-inner border border-white/[0.04] bg-white/[0.02] p-2">
        <svg width="100%" viewBox={`0 0 ${width} ${height}`} className="overflow-visible">
          <defs>
            <linearGradient id="perfGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={isPositive ? '#34D399' : '#F87171'} stopOpacity="0.3" />
              <stop offset="100%" stopColor={isPositive ? '#34D399' : '#F87171'} stopOpacity="0" />
            </linearGradient>
          </defs>
          <path
            d={`M ${padding} ${height / 4} H ${width - padding} M ${padding} ${height / 2} H ${width - padding} M ${padding} ${height - padding - 6} H ${width - padding}`}
            stroke="rgba(255,255,255,0.06)"
            strokeWidth="1"
            strokeLinecap="round"
            fill="none"
          />
          <motion.path
            d={areaPath}
            fill="url(#perfGradient)"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.8 }}
          />
          <motion.path
            d={linePath}
            fill="none"
            stroke={isPositive ? '#34D399' : '#F87171'}
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 1.2, ease: 'easeOut' }}
          />
        </svg>
      </div>
      <div className="mt-2 flex justify-between text-[10px] text-muted-foreground">
        <span>1M</span>
        <span>Now</span>
      </div>
    </Card>
  );
}
