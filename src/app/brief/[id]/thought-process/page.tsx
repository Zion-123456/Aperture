'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import AppShell from '@/components/AppShell';
import PageTransition from '@/components/ui/PageTransition';
import LoadingScreen from '@/components/ui/LoadingScreen';
import ThoughtProcessGraph from '@/components/brief/ThoughtProcessGraph';
import { BriefBackNav } from '@/components/brief/BriefSections';
import { getPrimaryAction } from '@/lib/ui/briefHelpers';
import { DailyBrief, Recommendation } from '@/types/database';

interface ThoughtProcessData {
  brief: DailyBrief | null;
  recommendations: Recommendation[];
}

export default function ThoughtProcessPage({ params }: { params: { id: string } }) {
  const { id } = params;
  const [briefData, setBriefData] = useState<ThoughtProcessData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadData() {
      try {
        const res = await fetch('/api/dashboard');
        if (res.ok) {
          const json = await res.json();
          if (json.latestBrief) {
            setBriefData({
              brief: json.latestBrief,
              recommendations: json.recommendations || [],
            });
          }
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, [id]);

  if (loading) {
    return <LoadingScreen message="Loading thought process…" />;
  }

  if (!briefData?.brief) {
    return (
      <AppShell>
        <main className="flex flex-col justify-center items-center min-h-[80vh] text-center px-6">
          <h2 className="text-xl font-bold text-foreground mb-2">No data available.</h2>
          <Link href="/dashboard" className="text-sm text-accent-blue">
            Back to Dashboard
          </Link>
        </main>
      </AppShell>
    );
  }

  const { brief, recommendations } = briefData;
  const primaryAction = getPrimaryAction(brief, recommendations);

  return (
    <AppShell>
      <PageTransition>
        <main className="space-y-6 px-4 pb-nav-offset pt-[calc(1.5rem+var(--safe-area-top))] sm:px-6">
          <BriefBackNav href={`/brief/${brief.id}`} label="Back" />

          <header className="space-y-3">
            <p className="text-[12px] font-medium uppercase tracking-[0.18em] text-white/45">
              Reasoning Graph
            </p>
            <h1 className="text-[clamp(28px,8vw,30px)] font-semibold tracking-[-0.04em] text-foreground">
              AI Thought Process
            </h1>
            <p className="max-w-[32ch] text-sm leading-relaxed text-muted">
              How Aperture arrived at today&apos;s recommendation.
            </p>
          </header>

          <ThoughtProcessGraph
            primaryAction={primaryAction}
            recommendations={recommendations}
            rationale={brief.rationale}
            confidence={brief.confidence_level}
          />
        </main>
      </PageTransition>
    </AppShell>
  );
}
