import { NextResponse } from 'next/server';
import repo from '@/lib/db/repo';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { briefId, useful, comment } = body;

    if (!briefId || useful === undefined) {
      return NextResponse.json({ error: 'Missing briefId or useful feedback flag.' }, { status: 400 });
    }

    const fb = {
      id: `fb-${Date.now()}`,
      brief_id: briefId,
      user_id: 'demo-user-id',
      useful,
      comment: comment || '',
      created_at: new Date().toISOString()
    };

    await repo.saveFeedback(fb);
    return NextResponse.json({ success: true, feedback: fb });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'Internal Server Error' }, { status: 500 });
  }
}
