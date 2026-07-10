import { NextResponse } from 'next/server';
import repo from '@/lib/db/repo';
import { LensOutput, Recommendation } from '@/types/database';

export async function GET() {
  try {
    const userId = 'demo-user-id'; // static MVP user
    
    // Fetch profile
    const profile = await repo.getProfile(userId);
    if (!profile) {
      return NextResponse.json({ error: 'Profile not found. Onboarding required.' }, { status: 404 });
    }

    // Fetch briefs, get the latest one
    const briefs = await repo.getDailyBriefs();
    const latestBrief = briefs[0] || null;

    let lenses: LensOutput[] = [];
    let recommendations: Recommendation[] = [];
    if (latestBrief) {
      lenses = await repo.getLensOutputs(latestBrief.id);
      recommendations = await repo.getRecommendations(latestBrief.id);
    }

    // Fetch all market assets to show prices/trends
    const assets = await repo.getAssets();

    // Fetch notifications
    const notifications = await repo.getNotifications(userId);

    return NextResponse.json({
      profile,
      latestBrief,
      lenses,
      recommendations,
      assets,
      notifications
    });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'Internal Server Error' }, { status: 500 });
  }
}
