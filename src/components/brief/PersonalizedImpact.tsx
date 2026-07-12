'use client';

import { motion } from 'framer-motion';
import { UserProfile, Asset } from '@/types/database';
import { EconomicEvent } from '@/types/intelligence';

interface PersonalizedImpactProps {
  profile: UserProfile;
  assets: Asset[];
  events: EconomicEvent[];
}

export default function PersonalizedImpact({ profile, assets, events }: PersonalizedImpactProps) {
  const watchlist = profile.watchlist_tickers || [];
  const portfolioSectors = assets.reduce((acc, asset) => {
    acc[asset.sector] = (acc[asset.sector] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const totalAssets = assets.length || 1;
  const topSector = Object.entries(portfolioSectors).sort((a, b) => b[1] - a[1])[0];
  const sectorExposure = topSector ? Math.round((topSector[1] / totalAssets) * 100) : 0;

  const relevantEvents = events.filter(event =>
    watchlist.some(ticker =>
      event.title?.toUpperCase().includes(ticker.toUpperCase()) ||
      event.description?.toUpperCase().includes(ticker.toUpperCase())
    ) || (topSector && event.title?.toLowerCase().includes(topSector[0].toLowerCase()))
  ).slice(0, 3);

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="aperture-card p-6 space-y-5"
    >
      <div>
        <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-white/45">
          Why This Matters To You
        </p>
        <h3 className="mt-1 text-[20px] font-semibold tracking-[-0.02em] text-foreground">
          Portfolio impact, not just market noise
        </h3>
      </div>

      <div className="space-y-4">
        {relevantEvents.length > 0 ? (
          relevantEvents.map((event, index) => {
            const isWatchlistRelevant = watchlist.some(ticker =>
              event.title?.toUpperCase().includes(ticker.toUpperCase()) ||
              event.description?.toUpperCase().includes(ticker.toUpperCase())
            );

            return (
              <motion.div
                key={event.id || index}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.08, duration: 0.4 }}
                className="rounded-inner border border-white/[0.04] bg-white/[0.02] p-4 space-y-2"
              >
                <div className="flex items-start justify-between gap-3">
                  <p className="text-[13px] font-semibold text-foreground">{event.title}</p>
                  <span className={`rounded-pill border px-2 py-0.5 text-[10px] font-semibold ${
                    event.impact === 'high'
                      ? 'border-accent-amber/20 bg-accent-amber/10 text-accent-amber'
                      : event.impact === 'medium'
                      ? 'border-white/10 bg-white/[0.03] text-white/60'
                      : 'border-white/[0.06] bg-white/[0.01] text-white/40'
                  }`}>
                    {event.impact} impact
                  </span>
                </div>
                <p className="text-[13px] leading-[1.65] text-white/65">
                  {isWatchlistRelevant
                    ? `This directly affects ${watchlist.filter(ticker =>
                        event.title?.toUpperCase().includes(ticker.toUpperCase()) ||
                        event.description?.toUpperCase().includes(ticker.toUpperCase())
                      ).join(', ')} in your watchlist.`
                    : `This affects ${sectorExposure}% of your portfolio through ${topSector?.[0] || 'your holdings'}.`
                  }
                </p>
                <p className="text-[12px] leading-[1.6] text-white/50">{event.description}</p>
              </motion.div>
            );
          })
        ) : (
          <div className="rounded-inner border border-white/[0.04] bg-white/[0.02] p-5 text-center space-y-2">
            <p className="text-[13px] font-medium text-foreground">No direct portfolio impact events today</p>
            <p className="text-[12px] leading-[1.6] text-white/55">
              Your portfolio is well-diversified and not directly exposed to major macro events scheduled today.
              Continue monitoring your watchlist for company-specific developments.
            </p>
          </div>
        )}
      </div>
    </motion.div>
  );
}
