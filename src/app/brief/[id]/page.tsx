'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import AppShell from '@/components/AppShell';
import PageTransition from '@/components/ui/PageTransition';
import LoadingScreen from '@/components/ui/LoadingScreen';
import {
  BriefSection,
  BriefGridSection,
  ActionChecklist,
  BriefBackNav,
  ThoughtProcessLink,
} from '@/components/brief/BriefSections';
import { getPrimaryAction } from '@/lib/ui/briefHelpers';
import { DailyBrief, LensOutput, Recommendation } from '@/types/database';

interface BriefData {
  brief: DailyBrief | null;
  lenses: LensOutput[];
  recommendations: Recommendation[];
}

export default function BriefDetailPage({ params }: { params: { id: string } }) {
  const { id } = params;
  const [briefData, setBriefData] = useState<BriefData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadBriefDetail() {
      try {
        const res = await fetch('/api/dashboard');
        if (res.ok) {
          const json = await res.json();
          if (json.latestBrief) {
            setBriefData({
              brief: json.latestBrief,
              lenses: json.lenses || [],
              recommendations: json.recommendations || [],
            });
            return;
          }
        }
        const fallback = await fetch('/api/brief/today');
        if (fallback.ok) {
          const fb = await fallback.json();
          setBriefData(fb);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    loadBriefDetail();
  }, [id]);

  if (loading) {
    return <LoadingScreen message="Loading brief…" />;
  }

  if (!briefData?.brief) {
    return (
      <AppShell>
        <main className="flex flex-col justify-center items-center min-h-[80vh] text-center px-6">
          <h2 className="text-xl font-bold text-foreground mb-2">We couldn&apos;t find that brief.</h2>
          <p className="text-sm text-muted mb-6">
            It may have been removed or the link is outdated.
          </p>
          <Link
            href="/dashboard"
            className="px-6 py-3 rounded-inner bg-white text-background text-sm font-semibold"
          >
            Back to Dashboard
          </Link>
        </main>
      </AppShell>
    );
  }

  const { brief, recommendations } = briefData;
  const primaryAction = getPrimaryAction(brief, recommendations || []);

  const gridSections = [
    {
      title: 'Why This Decision?',
      content: brief.rationale,
    },
    {
      title: 'Evidence',
      content: brief.market_summary,
    },
    {
      title: 'Risks',
      content:
        brief.risk_flags?.length > 0
          ? brief.risk_flags.join('. ') + '.'
          : 'No significant risk flags identified for today.',
    },
    {
      title: 'Alternative Views',
      content:
        recommendations?.length > 0
          ? recommendations
              .map((r: Recommendation) => `${r.asset_id}: ${r.action_type} — ${r.rationale}`)
              .join(' ')
          : 'No alternative asset views available.',
    },
  ];

  const checklistItems = [
    'Review your watchlist for alignment with today\'s recommendation',
    'Check your portfolio exposure against risk tolerance',
    'Read the AI thought process for full reasoning',
    'Set reminders for upcoming macro events',
  ];

  return (
    <AppShell>
      <PageTransition>
        <main className="space-y-8 px-4 pb-nav-offset pt-[calc(1.5rem+var(--safe-area-top))] sm:px-6">
          <BriefBackNav href="/dashboard" label="Back" />

          <header className="space-y-3">
            <p className="text-[12px] font-medium uppercase tracking-[0.18em] text-white/45">
              Daily Brief
            </p>
            <h1 className="font-editorial text-editorial-title text-foreground">
              Today&apos;s Detailed Analysis
            </h1>
            <p className="max-w-[32ch] text-sm leading-relaxed text-muted">
              A clear editorial breakdown of today&apos;s outlook, evidence, and the portfolio actions worth reviewing.
            </p>
          </header>

          <BriefSection title="Today's Outlook" delay={0.05}>
            <p>{brief.market_summary}</p>
          </BriefSection>

          <section className="aperture-card p-6">
            <div className="flex flex-col gap-4 min-[380px]:flex-row min-[380px]:items-start min-[380px]:justify-between">
              <div className="min-w-0">
                <p className="mb-2 text-[12px] font-medium uppercase tracking-[0.16em] text-white/45">
                  Recommendation
                </p>
                <p className="text-[clamp(34px,10vw,40px)] font-semibold leading-none tracking-[-0.05em] text-foreground">
                  {primaryAction}
                </p>
              </div>
              <div className="self-start rounded-pill border border-white/[0.08] bg-white/[0.03] px-3 py-1.5 text-[12px] font-semibold text-white/72">
                {brief.confidence_level}% confidence
              </div>
            </div>
            <div className="mt-5 hairline-divider pt-4">
              <BriefSection title="The Recommendation" delay={0.1}>
                <p>
                  <strong>{primaryAction}</strong>
                  {' — '}
                  {brief.top_recommended_action}. {brief.rationale}
                </p>
              </BriefSection>
              <ThoughtProcessLink briefId={brief.id} />
            </div>
          </section>

          <BriefGridSection sections={gridSections} />

          <ActionChecklist items={checklistItems} />

          {brief.source_citations?.length > 0 && (
            <section className="space-y-3 pt-2">
              <h2 className="text-sm font-semibold text-muted">Sources Consulted</h2>
              <div className="flex flex-wrap gap-2">
                {brief.source_citations.map((cite: string, i: number) => (
                  <span
                    key={i}
                    className="rounded-pill border border-white/[0.06] bg-white/[0.03] px-3 py-1 text-xs text-muted"
                  >
                    {cite}
                  </span>
                ))}
              </div>
            </section>
          )}

          <p className="pb-4 text-xs leading-relaxed text-muted-foreground">
            For your information only. This brief was generated by AI to help you think, not to advise you.
            Aperture is not a financial adviser. Always do your own research before investing.
          </p>
        </main>
      </PageTransition>
    </AppShell>
  );
}
