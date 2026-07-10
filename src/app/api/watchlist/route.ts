import { NextResponse } from 'next/server';
import repo from '@/lib/db/repo';

export async function GET() {
  try {
    const watchlist = await repo.getWatchlist('demo-user-id');
    return NextResponse.json({ watchlist });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'Internal Server Error' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { action, ticker } = body;

    if (!ticker || !['add', 'remove'].includes(action)) {
      return NextResponse.json({ error: 'Invalid payload. Ticker and action (add/remove) are required.' }, { status: 400 });
    }

    if (action === 'add') {
      await repo.addToWatchlist('demo-user-id', ticker);
    } else {
      await repo.removeFromWatchlist('demo-user-id', ticker);
    }

    const updatedWatchlist = await repo.getWatchlist('demo-user-id');
    return NextResponse.json({ success: true, watchlist: updatedWatchlist });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'Internal Server Error' }, { status: 500 });
  }
}
