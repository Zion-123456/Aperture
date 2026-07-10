import { NextResponse } from 'next/server';
import { aiService } from '@/lib/ai/service';
import repo from '@/lib/db/repo';

export async function POST(request: Request) {
  try {
    const userId = 'demo-user-id'; // static user for MVP
    
    // Parse target date from query if provided, else current date
    const body = await request.json().catch(() => ({}));
    const { date } = body;

    // Run AI pipeline
    const result = await aiService.generateDailyBriefForUser(userId, date);

    // Create a new notification to alert the user of their new brief
    await repo.addNotification({
      id: `notif-${Date.now()}`,
      user_id: userId,
      title: `Morning Brief Generated (${result.brief.date})`,
      message: `A fresh investment brief has been generated under your ${result.brief.confidence_level}% confidence model.`,
      read_status: false,
      created_at: new Date().toISOString()
    });

    return NextResponse.json({
      success: true,
      brief: result.brief,
      lensesCount: result.lenses.length,
      recommendationsCount: result.recommendations.length,
      auditLogId: result.auditLog.id
    });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'Internal Server Error' }, { status: 500 });
  }
}
