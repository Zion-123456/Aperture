import { NextResponse } from 'next/server';
import { BriefService } from '@/lib/services/briefService';

export async function GET(request: Request) {
  try {
    const userId = 'demo-user-id';
    
    const weekAhead = await (await BriefService.getInstance()).getWeekAhead(userId);
    
    if (!weekAhead) {
      return NextResponse.json({ error: 'Week ahead not found' }, { status: 404 });
    }
    
    return NextResponse.json({ weekAhead });
  } catch (error: any) {
    console.error('Error fetching week ahead:', error);
    return NextResponse.json(
      { error: error.message || 'Internal Server Error' },
      { status: 500 }
    );
  }
}
