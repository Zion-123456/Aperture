import { NextResponse } from 'next/server';
import repo from '@/lib/db/repo';

export async function GET() {
  try {
    const briefs = await repo.getDailyBriefs();
    const latestBrief = briefs[0] || null;

    if (!latestBrief) {
      return NextResponse.json({ error: 'No daily briefs found.' }, { status: 404 });
    }

    const lenses = await repo.getLensOutputs(latestBrief.id);
    const recommendations = await repo.getRecommendations(latestBrief.id);

    return NextResponse.json({
      brief: latestBrief,
      lenses,
      recommendations
    });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'Internal Server Error' }, { status: 500 });
  }
}
