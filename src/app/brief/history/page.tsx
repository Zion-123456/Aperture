'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import AppShell from '@/components/AppShell';
import PageTransition from '@/components/ui/PageTransition';
import LoadingScreen from '@/components/ui/LoadingScreen';
import { getPrimaryAction } from '@/lib/ui/briefHelpers';
import { DailyBrief, Recommendation } from '@/types/database';
import { motion } from 'framer-motion';

interface HistoryItem {
  id: string;
  date: string;
  action: string;
  confidence: number;
  rationale: string;
  outcome?: string;
  thesisValid?: boolean;
  lesson?: string;
}

export default function RecommendationHistoryPage() {
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadHistory() {
      try {
        const res = await fetch('/api/dashboard');
        if (res.ok) {
          const json = await res.json();
          const briefs = json.dailyBriefs || [];
          const recommendations = json.recommendations || [];
          
          const historyItems: HistoryItem[] = briefs.map((brief: DailyBrief) => {
            const recs = recommendations.filter((r: Recommendation) => r.brief_id === brief.id);
            const primary = recs[0];
            const action = primary ? primary.action_type.toUpperCase() : getPrimaryAction(brief, recs);
            
            return {
              id: brief.id,
              date: brief.date,
              action,
              confidence: brief.confidence_level,
              rationale: brief.top_recommended_action,
              outcome: primary && (primary as any).outcome,
              thesisValid: primary && (primary as any).thesisValid,
              lesson: primary && (primary as any).lesson,
            };
          });
          
          setHistory(historyItems);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    loadHistory();
  }, []);

  if (loading) {
    return <LoadingScreen message="Loading recommendation history…" />;
  }

  return (
    <AppShell>
      <PageTransition>
        <main className="space-y-6 px-4 pb-nav-offset pt-[calc(1.5rem+var(--safe-area-top))] sm:px-6">
          <Link href="/dashboard" className="touch-target inline-flex min-h-[44px] items-center gap-1.5 rounded-pill border border-white/[0.08] bg-white/[0.03] px-3 py-2 text-sm text-muted transition-colors hover:text-foreground">
            ← Back
          </Link>

          <header className="space-y-3">
            <p className="text-[12px] font-medium uppercase tracking-[0.18em] text-white/45">
              Trust Engine
            </p>
            <h1 className="font-editorial text-editorial-title text-foreground">
              Recommendation History
            </h1>
            <p className="max-w-[36ch] text-sm leading-relaxed text-muted">
              Every recommendation, outcome, and lesson learned. Transparency builds trust.
            </p>
          </header>

          {history.length === 0 ? (
            <div className="aperture-card p-8 text-center space-y-3">
              <p className="text-[15px] font-semibold text-foreground">No recommendations yet</p>
              <p className="text-sm text-muted">Your recommendation history will appear here once the first brief is generated.</p>
            </div>
          ) : (
            <div className="space-y-3">
              {history.map((item, index) => {
                const actionColor =
                  item.action === 'BUY' ? 'text-accent-green border-accent-green/20 bg-accent-green/10' :
                  item.action === 'AVOID' ? 'text-accent-red border-accent-red/20 bg-accent-red/10' :
                  item.action === 'WAIT' ? 'text-accent-amber border-accent-amber/20 bg-accent-amber/10' :
                  'text-accent-blue border-accent-blue/20 bg-accent-blue/10';

                return (
                  <motion.div
                    key={item.id}
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.06, duration: 0.4 }}
                    className="aperture-card p-5 space-y-3"
                  >
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                      <div className="flex items-center gap-3">
                        <div className={`rounded-pill border px-2.5 py-1 text-[11px] font-semibold ${actionColor}`}>
                          {item.action}
                        </div>
                        <div>
                          <p className="text-[13px] font-semibold text-foreground">
                            {new Date(item.date + 'T12:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                          </p>
                          <p className="text-[12px] text-white/50">{item.confidence}% confidence</p>
                        </div>
                      </div>
                      {item.outcome && (
                        <div className={`rounded-pill border px-2.5 py-1 text-[11px] font-semibold ${
                          item.thesisValid
                            ? 'border-accent-green/20 bg-accent-green/10 text-accent-green'
                            : 'border-accent-red/20 bg-accent-red/10 text-accent-red'
                        }`}>
                          {item.thesisValid ? 'Thesis Validated' : 'Thesis Invalidated'}
                        </div>
                      )}
                    </div>

                    <p className="text-[13px] leading-[1.65] text-white/65">{item.rationale}</p>

                    {item.outcome && (
                      <div className="space-y-2 pt-2">
                        <div className="hairline-divider pt-3">
                          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-white/42">30-Day Outcome</p>
                          <p className="mt-1 text-[12px] leading-[1.6] text-white/60">{item.outcome}</p>
                        </div>
                        {item.lesson && (
                          <div>
                            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-white/42">Lesson Learned</p>
                            <p className="mt-1 text-[12px] leading-[1.6] text-white/60">{item.lesson}</p>
                          </div>
                        )}
                      </div>
                    )}

                    {!item.outcome && (
                      <p className="text-[11px] text-white/35 italic">Outcome data will appear after 30 days</p>
                    )}
                  </motion.div>
                );
              })}
            </div>
          )}
        </main>
      </PageTransition>
    </AppShell>
  );
}
