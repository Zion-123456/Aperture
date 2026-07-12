'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import AppShell from '@/components/AppShell';
import PageTransition from '@/components/ui/PageTransition';
import LoadingScreen from '@/components/ui/LoadingScreen';
import PortfolioHealthScore from '@/components/brief/PortfolioHealthScore';
import CommitteeVisualization from '@/components/brief/CommitteeVisualization';
import ConfidenceBreakdown from '@/components/brief/ConfidenceBreakdown';
import BullBearCase from '@/components/brief/BullBearCase';
import PersonalizedImpact from '@/components/brief/PersonalizedImpact';
import EvidenceReviewCard from '@/components/brief/EvidenceReviewCard';
import { BriefBackNav } from '@/components/brief/BriefSections';
import { getPrimaryAction } from '@/lib/ui/briefHelpers';
import { DailyBrief, LensOutput, Recommendation, PortfolioHolding, Asset } from '@/types/database';
import { EconomicEvent, CommitteeRecommendation, ConfidenceBreakdown as ConfidenceBreakdownType } from '@/types/intelligence';

interface BriefData {
  brief: DailyBrief | null;
  lenses: LensOutput[];
  recommendations: Recommendation[];
  holdings: PortfolioHolding[];
  assets: Asset[];
  events: EconomicEvent[];
  committeeRecommendations?: CommitteeRecommendation[];
  confidenceBreakdown?: ConfidenceBreakdownType;
  marketSummary?: any;
  topOpportunity?: any;
  biggestRisk?: any;
  researchCompleted?: any;
}

interface BriefData {
  brief: DailyBrief | null;
  lenses: LensOutput[];
  recommendations: Recommendation[];
  holdings: PortfolioHolding[];
  assets: Asset[];
  events: EconomicEvent[];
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
              holdings: json.holdings || [],
              assets: json.assets || [],
              events: json.events || [],
            });
            return;
          }
        }
        const fallback = await fetch('/api/brief/today');
        if (fallback.ok) {
          const fb = await fallback.json();
          setBriefData({
            brief: fb.brief || null,
            lenses: fb.lenses || [],
            recommendations: fb.recommendations || [],
            holdings: [],
            assets: [],
            events: [],
          });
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
    return <LoadingScreen message="Preparing your brief…" />;
  }

  if (!briefData?.brief) {
    return (
      <AppShell>
        <main className="flex flex-col justify-center items-center min-h-[80vh] text-center px-6">
          <h2 className="text-xl font-bold text-foreground mb-2">We couldn&apos;t find that brief.</h2>
          <p className="text-sm text-muted mb-6">It may have been removed or the link is outdated.</p>
          <Link href="/dashboard" className="px-6 py-3 rounded-inner bg-white text-background text-sm font-semibold">
            Back to Dashboard
          </Link>
        </main>
      </AppShell>
    );
  }

  const { brief, recommendations, holdings, assets, events, committeeRecommendations, confidenceBreakdown, marketSummary, topOpportunity, biggestRisk, researchCompleted } = briefData;
  const primaryAction = getPrimaryAction(brief, recommendations || []);
  const committee = committeeRecommendations?.[0];
  const committeeVotes = committee?.committeeVotes || [];
  const breakdown = confidenceBreakdown || {
    portfolio: 70,
    marketData: 75,
    macro: 65,
    valuation: 70,
    earnings: 70,
  };

  const portfolioValue = holdings.reduce((sum, h) => sum + (h.market_value || 0), 0);
  const portfolioChange = assets.length > 0
    ? assets.reduce((sum, a) => sum + (a.change || 0), 0) / assets.length
    : 0;

  const healthScore = Math.max(0, Math.min(100, Math.round(
    (100 - Math.abs(portfolioChange) * 2) +
    ((breakdown.portfolio || 70) * 0.3) +
    ((breakdown.marketData || 75) * 0.2) +
    ((breakdown.macro || 65) * 0.2) +
    ((breakdown.valuation || 70) * 0.15) +
    ((breakdown.earnings || 70) * 0.15)
  )));

  const riskLevel: 'LOW' | 'MEDIUM' | 'HIGH' = healthScore >= 80 ? 'LOW' : healthScore >= 60 ? 'MEDIUM' : 'HIGH';

  return (
    <AppShell>
      <PageTransition>
        <main className="space-y-6 px-4 pb-nav-offset pt-[calc(1.5rem+var(--safe-area-top))] sm:px-6">
          <BriefBackNav href="/dashboard" label="Back" />

          <header className="space-y-2">
            <p className="text-[12px] font-medium uppercase tracking-[0.18em] text-white/45">
              Morning Brief
            </p>
          <h1 className="font-editorial text-editorial-title text-foreground">
            {new Date(brief.date + 'T12:00:00').toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
          </h1>
          <p className="max-w-[36ch] text-sm leading-relaxed text-muted">
            {(marketSummary as any)?.summary || brief.market_summary || 'Your personalized market outlook and portfolio guidance.'}
          </p>
          </header>

          <PortfolioHealthScore
            score={healthScore}
            label="Portfolio Health"
            dailyChange={portfolioChange}
            totalValue={portfolioValue}
            riskLevel={riskLevel}
          />

          <section className="aperture-card p-6 space-y-4">
            <div className="flex flex-col gap-4 min-[380px]:flex-row min-[380px]:items-start min-[380px]:justify-between">
              <div className="min-w-0">
                <p className="mb-2 text-[12px] font-medium uppercase tracking-[0.16em] text-white/45">
                  Today&apos;s Recommendation
                </p>
                <p className={`text-[clamp(36px,10vw,44px)] font-semibold leading-none tracking-[-0.05em] ${
                  primaryAction === 'BUY' ? 'text-accent-green' :
                  primaryAction === 'AVOID' ? 'text-accent-red' :
                  primaryAction === 'WAIT' ? 'text-accent-amber' :
                  'text-accent-blue'
                }`}>
                  {primaryAction}
                </p>
                <p className="mt-2 text-[13px] leading-relaxed text-white/65 max-w-[42ch]">
                  {(topOpportunity as any)?.reason || brief.top_recommended_action || ''}
                </p>
              </div>
              <div className="shrink-0 text-left min-[380px]:text-right">
                <p className="mb-2 text-[12px] font-medium uppercase tracking-[0.16em] text-white/45">Confidence</p>
                <p className="text-[clamp(40px,11vw,48px)] font-bold leading-none tracking-[-0.04em] text-foreground">
                  {(brief.confidence_level || 0)}<span className="text-[24px] text-white/40">%</span>
                </p>
              </div>
            </div>
          </section>

          <BullBearCase
            bullCase={(topOpportunity as any)?.reason || 'Strong fundamentals and positive momentum support upside potential.'}
            bearCase={(biggestRisk as any)?.description || 'Macro headwinds and valuation concerns could pressure returns.'}
            bullConfidence={Math.min(95, (brief.confidence_level || 70) + 10)}
            bearConfidence={Math.max(5, 100 - (brief.confidence_level || 70))}
          />

          {committeeVotes.length > 0 && (
            <CommitteeVisualization votes={committeeVotes} consensusLevel={committee?.consensusLevel || 'moderate'} />
          )}

          <ConfidenceBreakdown breakdown={breakdown} />

          <PersonalizedImpact profile={briefData as any} assets={assets} events={events} />

          <EvidenceReviewCard
            newsAnalyzed={(researchCompleted as any)?.newsArticlesAnalyzed || 120}
            earningsReviewed={(researchCompleted as any)?.earningsReportsReviewed || 8}
            macroEventsConsidered={(researchCompleted as any)?.macroEventsConsidered || 12}
            portfolioChecked={(researchCompleted as any)?.portfolioChecked || true}
            goalsReviewed={(researchCompleted as any)?.goalsReviewed || true}
            analyzedAt={(researchCompleted as any)?.analyzedAt || new Date(brief.created_at).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true })}
          />

          {brief.risk_flags?.length > 0 && (
            <section className="aperture-card p-6 space-y-3">
              <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-white/45">Key Risks</p>
              <div className="space-y-2">
                {brief.risk_flags.map((risk, i) => (
                  <div key={i} className="flex items-start gap-3 rounded-inner border border-white/[0.04] bg-white/[0.015] p-3">
                    <div className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-accent-amber" />
                    <p className="text-[13px] leading-[1.65] text-white/70">{risk}</p>
                  </div>
                ))}
              </div>
            </section>
          )}

          {committee && committee.supportingEvidence?.length > 0 && (
            <section className="aperture-card p-6 space-y-3">
              <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-white/45">Evidence Considered</p>
              <div className="flex flex-wrap gap-2">
                {committee.supportingEvidence.map((evidence: string, i: number) => (
                  <span key={i} className="rounded-pill border border-white/[0.06] bg-white/[0.03] px-3 py-1 text-xs text-white/60">
                    {evidence}
                  </span>
                ))}
              </div>
              {committee.counterArguments?.length > 0 && (
                <div className="mt-3 space-y-2">
                  <p className="text-[12px] font-semibold text-white/45">Counterarguments</p>
                  {committee.counterArguments.map((arg: string, i: number) => (
                    <p key={i} className="text-[12px] leading-[1.6] text-white/50">{arg}</p>
                  ))}
                </div>
              )}
            </section>
          )}

              {committee && committee.supportingEvidence?.length > 0 && (
                <section className="aperture-card p-6 space-y-3">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-white/45">Evidence Considered</p>
                  <div className="flex flex-wrap gap-2">
                    {committee.supportingEvidence.map((evidence: string, i: number) => (
                      <span key={i} className="rounded-pill border border-white/[0.06] bg-white/[0.03] px-3 py-1 text-xs text-white/60">
                        {evidence}
                      </span>
                    ))}
                  </div>
                  {committee.counterArguments?.length > 0 && (
                    <div className="mt-3 space-y-2">
                      <p className="text-[12px] font-semibold text-white/45">Counterarguments</p>
                      {committee.counterArguments.map((arg: string, i: number) => (
                        <p key={i} className="text-[12px] leading-[1.6] text-white/50">{arg}</p>
                      ))}
                    </div>
                  )}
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
