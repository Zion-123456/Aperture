import { NextResponse } from 'next/server';
import { RecommendationService } from '@/lib/services/recommendationService';

export async function GET(request: Request) {
  try {
    const userId = 'demo-user-id';
    
    const recommendationService = await RecommendationService.getInstance();
    const committeeRecommendations = await recommendationService.generateRecommendations(userId);
    const primaryRecommendation = await recommendationService.getPrimaryRecommendation(userId);
    
    return NextResponse.json({
      committeeRecommendations,
      primaryRecommendation,
    });
  } catch (error: any) {
    console.error('Error fetching recommendations:', error);
    return NextResponse.json(
      { error: error.message || 'Internal Server Error' },
      { status: 500 }
    );
  }
}
