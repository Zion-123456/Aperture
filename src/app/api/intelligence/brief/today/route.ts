import { NextResponse } from 'next/server';
import { BriefService } from '@/lib/services/briefService';

export async function GET(request: Request) {
  try {
    const userId = 'demo-user-id';
    
    const brief = await (await BriefService.getInstance()).getTodaysBrief(userId);
    
    if (!brief) {
      return NextResponse.json({ error: 'Brief not found' }, { status: 404 });
    }
    
    return NextResponse.json({ brief });
  } catch (error: any) {
    console.error('Error fetching today\'s brief:', error);
    return NextResponse.json(
      { error: error.message || 'Internal Server Error' },
      { status: 500 }
    );
  }
}
