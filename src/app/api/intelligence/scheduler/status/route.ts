import { NextResponse } from 'next/server';
import { getSchedulerStatus, triggerDailyPipeline, triggerPipelineForUser } from '@/lib/scheduler';

/**
 * GET /api/intelligence/scheduler/status
 * Get scheduler status
 */
export async function GET(request: Request) {
  try {
    const status = getSchedulerStatus();
    return NextResponse.json({ status });
  } catch (error: any) {
    console.error('Error fetching scheduler status:', error);
    return NextResponse.json(
      { error: error.message || 'Internal Server Error' },
      { status: 500 }
    );
  }
}

/**
 * POST /api/intelligence/scheduler/status
 * Manually trigger pipeline
 */
export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { userId, type } = body;
    
    if (type === 'daily') {
      await triggerDailyPipeline();
      return NextResponse.json({ message: 'Daily pipeline triggered' });
    } else if (type === 'user' && userId) {
      await triggerPipelineForUser(userId);
      return NextResponse.json({ message: `Pipeline triggered for user ${userId}` });
    } else {
      return NextResponse.json(
        { error: 'Invalid request. Specify type: "daily" or "user" with userId' },
        { status: 400 }
      );
    }
  } catch (error: any) {
    console.error('Error triggering pipeline:', error);
    return NextResponse.json(
      { error: error.message || 'Internal Server Error' },
      { status: 500 }
    );
  }
}
