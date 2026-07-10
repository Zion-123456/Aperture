import { NextResponse } from 'next/server';
import repo from '@/lib/db/repo';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const {
      name,
      country,
      budget_range,
      investment_goals,
      time_horizon,
      risk_tolerance,
      preferred_assets,
      watchlist_tickers,
      portfolio_summary
    } = body;

    // Validate essential inputs
    if (!name || !country || !risk_tolerance) {
      return NextResponse.json({ error: 'Missing required onboarding fields.' }, { status: 400 });
    }

    const updatedProfile = {
      user_id: 'demo-user-id', // MVP static demo user
      name,
      country,
      budget_range: budget_range || '$10,000 - $50,000',
      investment_goals: investment_goals || [],
      time_horizon: time_horizon || '5-10 years',
      risk_tolerance,
      preferred_assets: preferred_assets || [],
      watchlist_tickers: watchlist_tickers || [],
      portfolio_summary: portfolio_summary || '',
      updated_at: new Date().toISOString()
    };

    await repo.saveProfile(updatedProfile);

    // Sync watchlist tables
    for (const ticker of updatedProfile.watchlist_tickers) {
      await repo.addToWatchlist('demo-user-id', ticker);
    }

    return NextResponse.json({ success: true, profile: updatedProfile });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'Internal Server Error' }, { status: 500 });
  }
}
