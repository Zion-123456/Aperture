import { NextResponse } from 'next/server';
import { AnalysisService } from '@/lib/services/analysisService';

export async function GET(request: Request) {
  try {
    const userId = 'demo-user-id';
    
    const { searchParams } = new URL(request.url);
    const analysisType = searchParams.get('type');
    
    const analysisService = await AnalysisService.getInstance();
    
    if (analysisType) {
      const analysis = await analysisService.runAnalysis(userId, analysisType as any);
      return NextResponse.json({ analysis });
    } else {
      const analysisResults = await analysisService.runAllAnalysis(userId);
      return NextResponse.json({ analysis: analysisResults });
    }
  } catch (error: any) {
    console.error('Error fetching analysis:', error);
    return NextResponse.json(
      { error: error.message || 'Internal Server Error' },
      { status: 500 }
    );
  }
}
