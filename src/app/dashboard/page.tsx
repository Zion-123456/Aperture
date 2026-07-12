'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import AppShell from '@/components/AppShell';
import PageTransition from '@/components/ui/PageTransition';
import LoadingScreen from '@/components/ui/LoadingScreen';
import GreetingHeader from '@/components/dashboard/GreetingHeader';
import RecommendationCard from '@/components/dashboard/RecommendationCard';
import ResearchCompletedCard from '@/components/dashboard/ResearchCompletedCard';
import WeekAheadSection from '@/components/dashboard/WeekAheadSection';
import {
  getPrimaryAction,
  formatBriefDate,
  getResearchStats,
  getWeekAheadEvents,
} from '@/lib/ui/briefHelpers';
import { ThumbsUp, ThumbsDown, CheckCircle, ArrowRight } from 'lucide-react';
import Card from '@/components/ui/Card';
import {
  Asset,
  DailyBrief,
  Recommendation,
  UserProfile,
  LensOutput,
  Notification,
} from '@/types/database';

interface DashboardData {
  latestBrief: DailyBrief | null;
  recommendations: Recommendation[];
  profile: UserProfile;
  assets: Asset[];
  lenses: LensOutput[];
  notifications: Notification[];
}

export default function DashboardPage() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [feedbackGiven, setFeedbackGiven] = useState(false);
  const [feedbackUseful, setFeedbackUseful] = useState<boolean | null>(null);
  const [feedbackComment, setFeedbackComment] = useState('');
  const [submittingFeedback, setSubmittingFeedback] = useState(false);

  async function loadDashboard() {
    try {
      const res = await fetch('/api/dashboard');
      if (res.ok) {
        const json = await res.json();
        setData(json);
      }
    } catch (err) {
      console.error('Failed to load dashboard:', err);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadDashboard();
  }, []);

  const handleFeedback = async (useful: boolean) => {
    setFeedbackUseful(useful);
    setFeedbackGiven(true);
    try {
      await fetch('/api/feedback', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          briefId: data?.latestBrief?.id,
          useful,
          comment: '',
        }),
      });
    } catch (err) {
      console.error(err);
    }
  };

  const submitCommentFeedback = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmittingFeedback(true);
    try {
      await fetch('/api/feedback', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          briefId: data?.latestBrief?.id,
          useful: feedbackUseful,
          comment: feedbackComment,
        }),
      });
      setFeedbackGiven(true);
      setFeedbackComment('');
    } catch (err) {
      console.error(err);
    } finally {
      setSubmittingFeedback(false);
    }
  };

  if (loading) {
    return <LoadingScreen message="Preparing your morning brief…" />;
  }

  if (!data || !data.latestBrief) {
    return (
      <AppShell>
        <main className="flex flex-col justify-center items-center min-h-[80vh] text-center px-6 py-12">
          <h2 className="text-xl font-bold text-foreground mb-2">Your brief is on its way.</h2>
          <p className="text-sm text-muted mb-8 max-w-xs">
            Finish setup and we&apos;ll put together your first personalised market summary.
          </p>
          <Link
            href="/onboarding"
            className="px-6 py-3 rounded-inner bg-white text-background text-sm font-semibold hover:opacity-90 transition-opacity"
          >
            Start Onboarding
          </Link>
        </main>
      </AppShell>
    );
  }

  const { latestBrief, recommendations, profile, assets } = data;
  const primaryAction = getPrimaryAction(latestBrief, recommendations || []);
  const researchStats = getResearchStats(latestBrief, assets?.length || 0);
  const weekEvents = getWeekAheadEvents(latestBrief);

  return (
    <AppShell>
      <PageTransition>
        <main className="space-y-5 px-4 pb-nav-offset pt-[calc(1.5rem+var(--safe-area-top))] sm:px-6">
          <GreetingHeader
            name={profile.name}
            briefDate={formatBriefDate(latestBrief.date)}
            marketSummary={latestBrief.market_summary}
            briefId={latestBrief.id}
          />

          <RecommendationCard
            action={primaryAction}
            confidence={latestBrief.confidence_level}
            rationale={latestBrief.rationale}
          />

          <ResearchCompletedCard
            newsArticles={researchStats.newsArticles}
            earningsReports={researchStats.earningsReports}
            macroEvents={researchStats.macroEvents}
            portfolioChecked={researchStats.portfolioChecked}
            goalsReviewed={researchStats.goalsReviewed}
            analyzedAt={researchStats.analyzedAt}
          />

          <WeekAheadSection events={weekEvents} />

          <Link
            href="/brief/history"
            className="touch-target inline-flex min-h-[44px] items-center gap-2 rounded-pill border border-white/[0.08] bg-white/[0.03] px-4 py-2.5 text-sm font-medium text-foreground transition-colors hover:bg-white/[0.06]"
          >
            View Recommendation History
            <ArrowRight size={15} />
          </Link>

          {/* Feedback — preserved functionality, restyled */}
          <Card className="p-5">
            {!feedbackGiven ? (
              <div className="space-y-4">
                <div>
                  <h4 className="text-sm font-semibold text-foreground">Was this brief helpful?</h4>
                  <p className="mt-1 text-[12px] text-muted">
                    Your feedback helps us improve what you see tomorrow.
                  </p>
                </div>
                <div className="flex flex-col gap-3 min-[360px]:flex-row">
                  <button
                    onClick={() => handleFeedback(true)}
                    className="touch-target flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-inner border border-white/[0.06] px-4 py-3 text-sm font-medium text-muted transition-colors hover:border-accent-green/20 hover:text-accent-green"
                  >
                    <ThumbsUp size={15} />
                    Useful
                  </button>
                  <button
                    onClick={() => handleFeedback(false)}
                    className="touch-target flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-inner border border-white/[0.06] px-4 py-3 text-sm font-medium text-muted transition-colors hover:border-accent-red/20 hover:text-accent-red"
                  >
                    <ThumbsDown size={15} />
                    Not helpful
                  </button>
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="flex items-center gap-2 text-sm font-medium text-accent-green">
                  <CheckCircle size={16} />
                  Thanks! Anything specific you&apos;d like to tell us?
                </div>
                <form onSubmit={submitCommentFeedback} className="flex flex-col gap-2 min-[420px]:flex-row">
                  <input
                    type="text"
                    placeholder='e.g. "Too technical" or "Loved the NVIDIA section"'
                    value={feedbackComment}
                    onChange={(e) => setFeedbackComment(e.target.value)}
                    className="min-h-[44px] flex-grow rounded-inner border border-white/[0.06] bg-white/[0.03] px-4 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus:border-white/20 focus:outline-none"
                  />
                  <button
                    type="submit"
                    disabled={submittingFeedback}
                    className="touch-target min-h-[44px] rounded-inner bg-white px-4 py-2.5 text-sm font-semibold text-background transition-all disabled:opacity-50"
                  >
                    Submit
                  </button>
                </form>
              </div>
            )}
          </Card>
        </main>
      </PageTransition>
    </AppShell>
  );
}
