'use client';

import { useState, useEffect } from 'react';
import AppShell from '@/components/AppShell';
import PageTransition from '@/components/ui/PageTransition';
import LoadingScreen from '@/components/ui/LoadingScreen';
import Card from '@/components/ui/Card';
import { TrendingUp, TrendingDown, Plus, Check, Search } from 'lucide-react';
import { Asset } from '@/types/database';
import { cn } from '@/lib/ui/cn';

export default function WatchlistPage() {
  const [assets, setAssets] = useState<Asset[]>([]);
  const [watchlist, setWatchlist] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  async function loadWatchlistData() {
    try {
      const res = await fetch('/api/dashboard');
      if (res.ok) {
        const json = await res.json();
        setAssets(json.assets || []);
        setWatchlist(json.profile?.watchlist_tickers || []);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadWatchlistData();
  }, []);

  const toggleWatch = async (ticker: string) => {
    const isWatched = watchlist.includes(ticker);
    const action = isWatched ? 'remove' : 'add';

    if (isWatched) {
      setWatchlist(watchlist.filter((t) => t !== ticker));
    } else {
      setWatchlist([...watchlist, ticker]);
    }

    try {
      const res = await fetch('/api/watchlist', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action, ticker }),
      });
      if (res.ok) {
        const json = await res.json();
        setWatchlist(json.watchlist);
      }
    } catch (err) {
      console.error(err);
      loadWatchlistData();
    }
  };

  const filteredAssets = assets.filter(
    (a) =>
      a.ticker.toLowerCase().includes(search.toLowerCase()) ||
      a.name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <AppShell>
      <PageTransition>
        <main className="space-y-6 px-4 pb-nav-offset pt-[calc(1.75rem+var(--safe-area-top))] sm:px-6">
          <header>
            <h1 className="text-[clamp(26px,7vw,28px)] font-bold tracking-tight text-foreground">Watchlist</h1>
            <p className="text-sm text-muted mt-2">
              Configure your followed assets to tailor your personalized morning brief.
            </p>
          </header>

          <div className="relative">
            <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-muted" />
            <input
              type="text"
              placeholder="Filter by ticker or name…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="min-h-[48px] w-full rounded-card border border-white/[0.06] bg-card py-3.5 pl-11 pr-4 text-sm text-foreground placeholder:text-muted-foreground focus:border-white/15 focus:outline-none"
            />
          </div>

          {loading ? (
            <LoadingScreen message="Fetching assets…" />
          ) : (
            <div className="space-y-3">
              {filteredAssets.map((asset) => {
                const isWatched = watchlist.includes(asset.ticker);
                const isUp = asset.change >= 0;

                return (
                  <Card
                    key={asset.ticker}
                    className={cn(
                      'p-5',
                      isWatched && 'border-accent-blue/20'
                    )}
                    hover
                  >
                    <div className="flex flex-col gap-4 min-[400px]:flex-row min-[400px]:items-start min-[400px]:justify-between">
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          <span className="font-bold text-base text-foreground">{asset.ticker}</span>
                          <span className="text-[10px] bg-white/[0.04] px-2 py-0.5 rounded-full text-muted border border-white/[0.04]">
                            {asset.sector}
                          </span>
                        </div>
                        <span className="text-sm text-muted block truncate">{asset.name}</span>
                        {asset.raw_signals && (
                          <p className="text-xs text-muted-foreground mt-2 leading-relaxed line-clamp-2 italic">
                            &ldquo;{asset.raw_signals}&rdquo;
                          </p>
                        )}
                      </div>

                      <div className="flex shrink-0 items-center justify-between gap-3 min-[400px]:flex-col min-[400px]:items-end">
                        <div className="text-left min-[400px]:text-right">
                          <span className="font-bold text-sm text-foreground block">
                            ${asset.price.toFixed(2)}
                          </span>
                          <span
                            className={cn(
                              'text-xs font-semibold inline-flex items-center gap-0.5',
                              isUp ? 'text-accent-green' : 'text-accent-red'
                            )}
                          >
                            {isUp ? <TrendingUp size={11} /> : <TrendingDown size={11} />}
                            {isUp ? '+' : ''}
                            {asset.change}%
                          </span>
                        </div>
                        <button
                          onClick={() => toggleWatch(asset.ticker)}
                          className={cn(
                            'touch-target flex min-h-[44px] items-center gap-1.5 rounded-inner border px-3 py-2 text-xs font-semibold transition-all',
                            isWatched
                              ? 'bg-accent-blue/10 border-accent-blue/25 text-accent-blue'
                              : 'bg-white/[0.03] border-white/[0.06] text-muted hover:text-foreground'
                          )}
                        >
                          {isWatched ? (
                            <>
                              <Check size={13} />
                              Watching
                            </>
                          ) : (
                            <>
                              <Plus size={13} />
                              Follow
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  </Card>
                );
              })}
            </div>
          )}
        </main>
      </PageTransition>
    </AppShell>
  );
}
