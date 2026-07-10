'use client';

import { useState, useEffect } from 'react';
import AppShell from '@/components/AppShell';
import PageTransition from '@/components/ui/PageTransition';
import LoadingScreen from '@/components/ui/LoadingScreen';
import PortfolioHealth from '@/components/portfolio/PortfolioHealth';
import AllocationChart from '@/components/portfolio/AllocationChart';
import PerformanceChart from '@/components/portfolio/PerformanceChart';
import InvestmentCommittee from '@/components/portfolio/InvestmentCommittee';
import { Asset, LensOutput, UserProfile } from '@/types/database';

interface PortfolioData {
  profile: UserProfile | null;
  assets: Asset[];
  lenses: LensOutput[];
}

export default function PortfolioPage() {
  const [data, setData] = useState<PortfolioData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const res = await fetch('/api/dashboard');
        if (res.ok) {
          setData(await res.json());
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  if (loading) {
    return <LoadingScreen message="Loading portfolio…" />;
  }

  if (!data?.profile) {
    return (
      <AppShell>
        <main className="flex flex-col justify-center items-center min-h-[80vh] text-center px-6">
          <p className="text-sm text-muted">Complete onboarding to view your portfolio.</p>
        </main>
      </AppShell>
    );
  }

  const { profile, assets, lenses } = data;
  const watchlist = profile.watchlist_tickers || [];

  return (
    <AppShell>
      <PageTransition>
        <main className="space-y-5 px-4 pb-nav-offset pt-[calc(1.75rem+var(--safe-area-top))] sm:px-6">
          <PortfolioHealth
            assets={assets || []}
            watchlistTickers={watchlist}
            portfolioSummary={profile.portfolio_summary}
          />

          <div className="grid grid-cols-1 gap-3 min-[540px]:grid-cols-2">
            <AllocationChart assets={assets || []} watchlistTickers={watchlist} />
            <PerformanceChart assets={assets || []} watchlistTickers={watchlist} />
          </div>

          <InvestmentCommittee lenses={lenses || []} />
        </main>
      </PageTransition>
    </AppShell>
  );
}
