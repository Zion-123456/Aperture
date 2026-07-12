'use client';

import { useState, useEffect, useMemo } from 'react';
import Link from 'next/link';
import AppShell from '@/components/AppShell';
import PageTransition from '@/components/ui/PageTransition';
import LoadingScreen from '@/components/ui/LoadingScreen';
import PortfolioHealthScore from '@/components/brief/PortfolioHealthScore';
import ChiefInvestmentOfficerHero from '@/components/brief/ChiefInvestmentOfficerHero';
import MarketPulseCard, { MarketExplanation } from '@/components/brief/MarketPulseCard';
import CommitteeVisualization from '@/components/brief/CommitteeVisualization';
import ConfidenceBreakdown from '@/components/brief/ConfidenceBreakdown';
import BullBearCase from '@/components/brief/BullBearCase';
import PersonalizedImpact from '@/components/brief/PersonalizedImpact';
import EvidenceReviewCard from '@/components/brief/EvidenceReviewCard';
import InvestmentDisciplineCard from '@/components/brief/InvestmentDisciplineCard';
import TodaysLessonCard from '@/components/brief/TodaysLessonCard';
import { BriefBackNav, SectionHeader, ActionChecklist } from '@/components/brief/BriefSections';
import { getPrimaryAction, PrimaryAction } from '@/lib/ui/briefHelpers';
import {
  deriveCommitteeVotes,
  deriveResearchStats,
  estimateResearchTimeSaved,
  deriveDiscipline,
  pickTodaysLesson,
  estimateReadingTime,
} from '@/lib/ui/cioDerive';
import { DailyBrief, LensOutput, Recommendation, PortfolioHolding, Asset, UserProfile } from '@/types/database';
import { EconomicEvent, ConfidenceBreakdown as ConfidenceBreakdownType, ActionType } from '@/types/intelligence';

interface BriefData {
  brief: DailyBrief | null;
  lenses: LensOutput[];
  recommendations: Recommendation[];
  holdings: PortfolioHolding[];
  assets: Asset[];
  events: EconomicEvent[];
  profile: UserProfile | null;
  confidenceBreakdown?: ConfidenceBreakdownType;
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
              profile: json.profile || null,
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
            profile: null,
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

  const safe = briefData;
  const brief = safe?.brief ?? null;
  const lenses = safe?.lenses ?? [];
  const recommendations = safe?.recommendations ?? [];
  const holdings = safe?.holdings ?? [];
  const assets = safe?.assets ?? [];
  const events = safe?.events ?? [];
  const profile = safe?.profile ?? null;
  const primaryAction: PrimaryAction = brief ? getPrimaryAction(brief, recommendations) : 'WAIT';

  const committee = useMemo(
    () => brief ? deriveCommitteeVotes(brief, lenses, recommendations) : { votes: [], consensusLevel: 'moderate', finalAction: 'WAIT' as ActionType, agreement: 0 },
    [brief, lenses, recommendations]
  );
  const breakdown = briefData?.confidenceBreakdown || {
    portfolio: 70,
    marketData: 75,
    macro: 65,
    valuation: 70,
    earnings: 70,
  };

  const researchStats = useMemo(
    () =>
      brief
        ? deriveResearchStats(brief, assets.length)
        : { financialFilings: 60, analystReports: 8, newsArticles: 80, macroEvents: 6, portfolioChecked: true, goalsReviewed: true },
    [brief, assets.length]
  );
  const timeSaved = useMemo(() => estimateResearchTimeSaved(researchStats), [researchStats]);
  const readingTime = useMemo(
    () => (brief ? estimateReadingTime([brief.rationale, brief.market_summary, (brief.risk_flags || []).join(' ')].join(' ')) : 3),
    [brief]
  );
  const discipline = useMemo(() => deriveDiscipline(assets, profile, primaryAction), [assets, profile, primaryAction]);
  const lesson = useMemo(
    () => (brief ? pickTodaysLesson(brief, primaryAction) : 'Discipline beats conviction over time.'),
    [brief, primaryAction]
  );

  const recommendationSentence = useMemo(
    () =>
      brief && brief.rationale && brief.rationale.trim()
        ? brief.rationale.split('. ')[0].replace(/\.$/, '') + '.'
        : brief?.top_recommended_action || '',
    [brief]
  );

  const { portfolioValue, portfolioChange, healthScore, riskLevel, topSector, sectorPct, affectedHoldings } =
    useMemo(() => {
      const value = holdings.reduce((sum, h) => sum + (h.market_value || 0), 0);
      const change =
        assets.length > 0 ? assets.reduce((sum, a) => sum + (a.change || 0), 0) / assets.length : 0;
      const score = Math.max(
        0,
        Math.min(
          100,
          Math.round(
            (100 - Math.abs(change) * 2) +
              ((breakdown.portfolio || 70) * 0.3) +
              ((breakdown.marketData || 75) * 0.2) +
              ((breakdown.macro || 65) * 0.2) +
              ((breakdown.valuation || 70) * 0.15) +
              ((breakdown.earnings || 70) * 0.15)
          )
        )
      );
      const level: 'LOW' | 'MEDIUM' | 'HIGH' = score >= 80 ? 'LOW' : score >= 60 ? 'MEDIUM' : 'HIGH';

      const sectorCounts = assets.reduce<Record<string, number>>((acc, a) => {
        if (a.sector) acc[a.sector] = (acc[a.sector] || 0) + 1;
        return acc;
      }, {});
      const topSectorEntry = Object.entries(sectorCounts).sort((a, b) => b[1] - a[1])[0];
      const tSector = topSectorEntry?.[0];
      const sPct = topSectorEntry ? Math.round((topSectorEntry[1] / (assets.length || 1)) * 100) : 0;
      const aff = (holdings.length ? holdings : assets)
        .slice(0, 3)
        .map((h) => ('ticker' in h ? h.ticker : (h as Asset).ticker))
        .filter(Boolean);

      return {
        portfolioValue: value,
        portfolioChange: change,
        healthScore: score,
        riskLevel: level,
        topSector: tSector,
        sectorPct: sPct,
        affectedHoldings: aff,
      };
    }, [holdings, assets, breakdown]);

  const explanations: MarketExplanation[] = useMemo(
    () => (brief ? buildExplanations(events, brief.risk_flags || [], affectedHoldings, topSector, sectorPct) : []),
    [events, brief, affectedHoldings, topSector, sectorPct]
  );

  const actionItems = useMemo(
    () =>
      recommendations.length > 0
        ? recommendations.slice(0, 4).map(
            (r) => `${r.action_type.toUpperCase()} ${r.asset_name} — ${(r.rationale || 'aligned with your plan').split('. ')[0]}`
          )
        : [`${primaryAction} and hold to your plan with disciplined position sizing.`],
    [recommendations, primaryAction]
  );

  const analyzedAt = brief
    ? new Date(brief.created_at).toLocaleTimeString('en-US', {
        hour: 'numeric',
        minute: '2-digit',
        hour12: true,
      })
    : '';

  if (loading) {
    return <LoadingScreen message="Preparing your brief…" />;
  }

  if (!brief) {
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

  return (
    <AppShell>
      <PageTransition>
        <main className="space-y-7 px-4 pb-nav-offset pt-[calc(1.5rem+var(--safe-area-top))] sm:px-6">
          <BriefBackNav href="/dashboard" label="Back" />

          <ChiefInvestmentOfficerHero
            action={primaryAction}
            recommendation={recommendationSentence}
            readingTime={readingTime}
            confidence={brief.confidence_level || 0}
            updatedAt={analyzedAt}
          />

          <SectionHeader index={1} eyebrow="What happened?" title="The market today" />
          <PortfolioHealthScore
            score={healthScore}
            label="Portfolio Health"
            dailyChange={portfolioChange}
            totalValue={portfolioValue}
            riskLevel={riskLevel}
          />
          <MarketPulseCard
            summary={brief.market_summary || 'Your personalized market outlook and portfolio guidance.'}
            explanations={explanations}
          />

          <SectionHeader index={2} eyebrow="Why does it matter to me?" title="Your portfolio, specifically" />
          <PersonalizedImpact profile={profile as any} assets={assets} events={events} />

          <SectionHeader index={3} eyebrow="What should I do?" title="Your move" />
          <BullBearCase
            bullCase="Conviction in quality holdings is rewarded over time; the current setup favors patient, disciplined accumulation."
            bearCase={
              (brief.risk_flags && brief.risk_flags[0]) ||
              'Macro and valuation headwinds could pressure near-term returns.'
            }
            bullConfidence={Math.min(95, (brief.confidence_level || 70) + 10)}
            bearConfidence={Math.max(5, 100 - (brief.confidence_level || 70))}
          />
          <ActionChecklist items={actionItems} />

          <SectionHeader index={4} eyebrow="Why should I trust this?" title="The committee & the evidence" />
          <CommitteeVisualization
            votes={committee.votes as any}
            consensusLevel={committee.consensusLevel}
            finalAction={committee.finalAction}
            agreement={committee.agreement}
          />
          <ConfidenceBreakdown breakdown={breakdown as ConfidenceBreakdownType} />
          <EvidenceReviewCard
            financialFilings={researchStats.financialFilings}
            analystReports={researchStats.analystReports}
            newsArticles={researchStats.newsArticles}
            macroEvents={researchStats.macroEvents}
            portfolioChecked={researchStats.portfolioChecked}
            goalsReviewed={researchStats.goalsReviewed}
            analyzedAt={analyzedAt}
            timeSavedHours={timeSaved}
          />

          <SectionHeader index={5} eyebrow="What can I learn?" title="Build the habit" />
          <TodaysLessonCard lesson={lesson} />
          <InvestmentDisciplineCard stats={discipline} />

          <p className="pb-4 text-xs leading-relaxed text-muted-foreground">
            For your information only. This brief was generated by AI to help you think, not to advise you.
            Aperture is not a financial adviser. Always do your own research before investing.
          </p>
        </main>
      </PageTransition>
    </AppShell>
  );
}

function buildExplanations(
  events: EconomicEvent[],
  riskFlags: string[],
  holdings: string[],
  topSector?: string,
  sectorPct = 0
): MarketExplanation[] {
  const list: MarketExplanation[] = [];

  events.slice(0, 3).forEach((e) => {
    list.push({
      title: e.title,
      whyItMatters: e.description,
      whyToPortfolio: topSector
        ? `Affects roughly ${sectorPct}% of your book through the ${topSector} sleeve.`
        : 'Broad macro read with limited direct portfolio linkage.',
      holdingsAffected: holdings,
      whatToDo:
        e.impact === 'high'
          ? 'Review exposure and size new positions carefully.'
          : 'Monitor for now; no action required yet.',
    });
  });

  riskFlags.slice(0, 2).forEach((r) => {
    list.push({
      title: r.length > 52 ? `${r.slice(0, 52)}…` : r,
      whyItMatters: r,
      whyToPortfolio: topSector
        ? `Concentrated in your ${topSector} exposure (${sectorPct}%).`
        : 'Keep an eye on your overall risk balance.',
      holdingsAffected: holdings,
      whatToDo: 'Hold position sizing disciplined and revisit on any weakness.',
    });
  });

  return list.slice(0, 4);
}
