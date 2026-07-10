import { NextResponse } from 'next/server';
import { PortfolioService } from '@/lib/services/portfolioService';

export async function GET(request: Request) {
  try {
    const userId = 'demo-user-id';
    
    const portfolioSummary = await PortfolioService.getInstance().getPortfolioSummary(userId);
    
    return NextResponse.json({ portfolio: portfolioSummary });
  } catch (error: any) {
    console.error('Error fetching portfolio:', error);
    return NextResponse.json(
      { error: error.message || 'Internal Server Error' },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const userId = 'demo-user-id';
    
    const body = await request.json();
    const { ticker, shares, averageCost, sector, region } = body;
    
    if (!ticker || !shares || !averageCost) {
      return NextResponse.json(
        { error: 'Missing required fields: ticker, shares, averageCost' },
        { status: 400 }
      );
    }
    
    const holding = await PortfolioService.getInstance().addHolding({
      user_id: userId,
      ticker,
      shares: parseFloat(shares),
      average_cost: parseFloat(averageCost),
      current_price: parseFloat(averageCost),
      market_value: parseFloat(shares) * parseFloat(averageCost),
      sector: sector || 'Other',
      region: region || 'US',
      currency: 'USD',
    });
    
    return NextResponse.json({ holding }, { status: 201 });
  } catch (error: any) {
    console.error('Error adding holding:', error);
    return NextResponse.json(
      { error: error.message || 'Internal Server Error' },
      { status: 500 }
    );
  }
}
