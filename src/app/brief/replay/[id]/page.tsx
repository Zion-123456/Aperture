'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import AppShell from '@/components/AppShell';
import PageTransition from '@/components/ui/PageTransition';
import LoadingScreen from '@/components/ui/LoadingScreen';
import { ArrowLeft, ThumbsUp, ThumbsDown, RotateCcw, CheckCircle2, XCircle } from 'lucide-react';
import { DailyBrief, Recommendation as DbRecommendation } from '@/types/database';

interface ReplayData {
  recommendation: DbRecommendation & {
    confidence?: number;
    supportingEvidence?: any[];
    alternativeView?: any;
    keyRisks?: any[];
    outcome?: string;
    thesisValid?: boolean;
    lesson?: string;
  };
  brief: DailyBrief | null;
}

export default function DecisionReplayPage({ params }: { params: { id: string } }) {
  const { id } = params;
  const [data, setData] = useState<ReplayData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadReplay() {
      try {
        const res = await fetch(`/api/dashboard`);
        if (res.ok) {
          const json = await res.json();
          const rec = (json.recommendations || []).find((r: DbRecommendation) => r.id === id);
          const brief = json.latestBrief;
          if (rec) {
            setData({
              recommendation: rec as any,
              brief,
            });
          }
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    loadReplay();
  }, [id]);

  if (loading) {
    return <LoadingScreen message="Loading decision replay…" />;
  }

  if (!data?.recommendation) {
    return (
      <AppShell>
        <main className="flex flex-col justify-center items-center min-h-[80vh] text-center px-6">
          <h2 className="text-xl font-bold text-foreground mb-2">Decision not found.</h2>
          <p className="text-sm text-muted mb-6">This recommendation may have been removed or the link is outdated.</p>
          <Link href="/brief/history" className="px-6 py-3 rounded-inner bg-white text-background text-sm font-semibold">
            View History
          </Link>
        </main>
      </AppShell>
    );
  }

  const { recommendation, brief } = data;
  const actionType = recommendation.action_type.toUpperCase();
  const actionColor =
    actionType === 'BUY' ? 'text-accent-green' :
    actionType === 'AVOID' ? 'text-accent-red' :
    actionType === 'WAIT' ? 'text-accent-amber' : 'text-accent-blue';

  const outcome = (recommendation as any).outcome;
  const thesisValid = (recommendation as any).thesisValid;
  const lesson = (recommendation as any).lesson;

  return (
    <AppShell>
      <PageTransition>
        <main className="space-y-6 px-4 pb-nav-offset pt-[calc(1.5rem+var(--safe-area-top))] sm:px-6">
          <Link href="/brief/history" className="touch-target inline-flex min-h-[44px] items-center gap-1.5 rounded-pill border border-white/[0.08] bg-white/[0.03] px-3 py-2 text-sm text-muted transition-colors hover:text-foreground">
            <ArrowLeft size={16} />
            Back to History
          </Link>

          <header className="space-y-2">
            <p className="text-[12px] font-medium uppercase tracking-[0.18em] text-white/45">
              Decision Replay
            </p>
            <h1 className="font-editorial text-editorial-title text-foreground">
              {recommendation.asset_name} — {actionType}
            </h1>
            <p className="max-w-[36ch] text-sm leading-relaxed text-muted">
              Full transparency on this recommendation: the reason, the committee vote, the evidence, and the outcome.
            </p>
          </header>

          <section className="aperture-card p-6 space-y-4">
            <div className="flex flex-col gap-4 min-[380px]:flex-row min-[380px]:items-start min-[380px]:justify-between">
              <div className="min-w-0">
                <p className="mb-2 text-[12px] font-medium uppercase tracking-[0.16em] text-white/45">Action</p>
                <p className={`text-[clamp(36px,10vw,44px)] font-semibold leading-none tracking-[-0.05em] ${actionColor}`}>
                  {actionType}
                </p>
                <p className="mt-2 text-[13px] leading-relaxed text-white/65 max-w-[42ch]">{recommendation.rationale}</p>
              </div>
              <div className="shrink-0 text-left min-[380px]:text-right">
                <p className="mb-2 text-[12px] font-medium uppercase tracking-[0.16em] text-white/45">Confidence</p>
                <p className="text-[clamp(40px,11vw,48px)] font-bold leading-none tracking-[-0.04em] text-foreground">
                  {(recommendation as any).confidence || 70}<span className="text-[24px] text-white/40">%</span>
                </p>
              </div>
            </div>
          </section>

          <section className="aperture-card p-6 space-y-4">
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-white/45">Supporting Evidence</p>
            <div className="space-y-2">
              {((recommendation as any).supportingEvidence || []).map((evidence: any, i: number) => (
                <div key={i} className="flex items-start gap-3 rounded-inner border border-white/[0.04] bg-white/[0.015] p-3">
                  <ThumbsUp size={14} className="mt-0.5 shrink-0 text-accent-green" />
                  <div>
                    <p className="text-[13px] font-medium text-foreground">{evidence.category || 'Evidence'}</p>
                    <p className="text-[12px] leading-[1.6] text-white/60">{evidence.point}</p>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {(recommendation as any).alternativeView && (
            <section className="aperture-card p-6 space-y-3">
              <div className="flex items-center gap-2">
                <ThumbsDown size={14} className="text-accent-red" />
                <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-white/45">Counterargument</p>
              </div>
              <p className="text-[14px] font-medium text-foreground">{(recommendation as any).alternativeView.perspective}</p>
              <p className="text-[13px] leading-[1.65] text-white/65">{(recommendation as any).alternativeView.reasoning}</p>
            </section>
          )}

          {(recommendation as any).keyRisks?.length > 0 && (
            <section className="aperture-card p-6 space-y-3">
              <div className="flex items-center gap-2">
                <RotateCcw size={14} className="text-accent-amber" />
                <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-white/45">Key Risks</p>
              </div>
              <div className="space-y-2">
                {(recommendation as any).keyRisks.map((risk: any, i: number) => (
                  <div key={i} className="flex items-start gap-3 rounded-inner border border-white/[0.04] bg-white/[0.015] p-3">
                    <div className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-accent-amber" />
                    <div>
                      <p className="text-[13px] font-medium text-foreground">{risk.risk}</p>
                      <p className="text-[12px] text-white/50">Probability: {risk.probability} · Impact: {risk.impact}</p>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          {outcome && (
            <section className="aperture-card p-6 space-y-4">
              <div className="flex items-center justify-between gap-3">
                <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-white/45">30-Day Outcome</p>
                <div className={`flex items-center gap-1.5 rounded-pill border px-2.5 py-1 text-[11px] font-semibold ${
                  thesisValid
                    ? 'border-accent-green/20 bg-accent-green/10 text-accent-green'
                    : 'border-accent-red/20 bg-accent-red/10 text-accent-red'
                }`}>
                  {thesisValid ? <CheckCircle2 size={13} /> : <XCircle size={13} />}
                  {thesisValid ? 'Thesis Validated' : 'Thesis Invalidated'}
                </div>
              </div>
              <p className="text-[13px] leading-[1.7] text-white/70">{outcome}</p>
              {lesson && (
                <div className="rounded-inner border border-white/[0.04] bg-white/[0.02] p-4">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-white/42 mb-1">Lesson Learned</p>
                  <p className="text-[13px] leading-[1.65] text-white/65">{lesson}</p>
                </div>
              )}
            </section>
          )}

          {!outcome && (
            <div className="aperture-card p-6 text-center space-y-2">
              <p className="text-[13px] font-medium text-foreground">Outcome tracking in progress</p>
              <p className="text-[12px] leading-[1.6] text-white/55">
                This recommendation was made on {brief ? new Date(brief.date + 'T12:00:00').toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' }) : 'recently'}. 
                Check back in 30 days for the outcome and thesis validation.
              </p>
            </div>
          )}

          {brief?.source_citations && (
            <section className="space-y-3 pt-2">
              <h2 className="text-[13px] font-semibold text-muted">Sources Used</h2>
              <div className="flex flex-wrap gap-2">
                {brief.source_citations.map((cite: string, i: number) => (
                  <span key={i} className="rounded-pill border border-white/[0.06] bg-white/[0.03] px-3 py-1 text-xs text-muted">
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
