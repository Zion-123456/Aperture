import { NextResponse } from 'next/server';
import repo from '@/lib/db/repo';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { logId, status, notes } = body;

    if (!logId || !status) {
      return NextResponse.json({ error: 'Missing logId or status for review.' }, { status: 400 });
    }

    await repo.updateAuditLog(logId, {
      status,
      reviewer_notes: notes || ''
    });

    return NextResponse.json({ success: true });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'Internal Server Error' }, { status: 500 });
  }
}
