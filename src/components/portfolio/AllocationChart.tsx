'use client';

import { useMemo } from 'react';
import { motion } from 'framer-motion';
import { Asset } from '@/types/database';
import Card from '@/components/ui/Card';

const SECTOR_COLORS = ['#60A5FA', '#34D399', '#A78BFA', '#FBBF24', '#F87171', '#FB923C'];

interface AllocationChartProps {
  assets: Asset[];
  watchlistTickers: string[];
}

export default function AllocationChart({ assets, watchlistTickers }: AllocationChartProps) {
  const { watched, segments } = useMemo(() => {
    const nextWatched = assets.filter((a) => watchlistTickers.includes(a.ticker));
    const sectorMap: Record<string, number> = {};

    nextWatched.forEach((asset) => {
      sectorMap[asset.sector] = (sectorMap[asset.sector] || 0) + 1;
    });

    const sectors = Object.entries(sectorMap);
    const total = sectors.reduce((sum, [, count]) => sum + count, 0) || 1;
    let cumulative = 0;

    return {
      watched: nextWatched,
      segments: sectors.map(([sector, count], idx) => {
        const pct = count / total;
        const start = cumulative;
        cumulative += pct;
        return { sector, pct, start, color: SECTOR_COLORS[idx % SECTOR_COLORS.length] };
      }),
    };
  }, [assets, watchlistTickers]);

  const size = 120;
  const stroke = 16;
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;

  return (
    <Card className="flex min-h-[250px] flex-col items-center p-5">
      <div className="mb-4 self-start">
        <p className="text-[12px] font-medium text-white/54">Donut Allocation</p>
        <p className="mt-1 text-[11px] text-muted-foreground">Sector balance across tracked positions.</p>
      </div>
      <div className="relative">
        <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke="rgba(255,255,255,0.04)"
            strokeWidth={stroke}
          />
          {segments.map((seg, idx) => (
            <motion.circle
              key={seg.sector}
              cx={size / 2}
              cy={size / 2}
              r={radius}
              fill="none"
              stroke={seg.color}
              strokeWidth={stroke}
              strokeDasharray={`${seg.pct * circumference} ${circumference}`}
              strokeDashoffset={-seg.start * circumference}
              strokeLinecap="butt"
              initial={{ strokeDasharray: `0 ${circumference}` }}
              animate={{
                strokeDasharray: `${seg.pct * circumference} ${circumference}`,
              }}
              transition={{ delay: 0.2 + idx * 0.15, duration: 0.8, ease: 'easeOut' }}
              style={{ transform: 'rotate(-90deg)', transformOrigin: 'center' }}
            />
          ))}
        </svg>
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="text-center">
            <p className="text-[10px] uppercase tracking-[0.14em] text-white/38">Tracked</p>
            <span className="text-lg font-bold text-foreground">{watched.length}</span>
          </div>
        </div>
      </div>
      <div className="mt-4 w-full space-y-1.5">
        {segments.map((seg) => (
          <div key={seg.sector} className="flex items-center justify-between text-xs">
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full" style={{ background: seg.color }} />
              <span className="text-white/68">{seg.sector}</span>
            </div>
            <span className="text-muted-foreground">{Math.round(seg.pct * 100)}%</span>
          </div>
        ))}
      </div>
    </Card>
  );
}
