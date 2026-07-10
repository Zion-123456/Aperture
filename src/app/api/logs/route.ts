import { NextResponse } from 'next/server';
import repo from '@/lib/db/repo';

export async function GET() {
  try {
    const logs = await repo.getAuditLogs();
    return NextResponse.json({ logs });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'Internal Server Error' }, { status: 500 });
  }
}
