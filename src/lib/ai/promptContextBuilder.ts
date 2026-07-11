import { UserProfile, PortfolioHolding, Asset } from '@/types/database';
import { MarketSnapshot } from '@/types/intelligence';
import { PROMPTS, LENS_PHILOSOPHIES } from './prompts';

export interface PromptContext {
  profileContext: string;
  signalSummary: string;
  lensCommentary: {
    lensId: string;
    lensName: string;
    sentiment: string;
    commentary: string;
  }[];
  complianceWarning: string;
}

export class PromptContextBuilder {
  static buildPromptContext(
    profile: UserProfile,
    holdings: PortfolioHolding[],
    assets: Asset[],
    marketSnapshot: MarketSnapshot | null,
    analyses: Record<string, any>
  ): PromptContext {
    const assetSnapshots = assets.map(asset => ({
      ticker: asset.ticker,
      name: asset.name,
      price: asset.price,
      change: asset.change,
    }));

    const macroData = PromptContextBuilder.buildMacroData(marketSnapshot, analyses.macro);

    const profileContext = PROMPTS.profileSummarizer(profile);

    const signalSummary = PROMPTS.signalSummarizer(assetSnapshots, macroData);

    const lensCommentary = Object.entries(LENS_PHILOSOPHIES).map(([lensId, lens]) => {
      const result = PROMPTS.lensCommentary(
        lensId,
        lens.name,
        lens.philosophy,
        signalSummary,
        profileContext
      );
      return {
        lensId,
        lensName: lens.name,
        sentiment: 'neutral',
        commentary: result,
      };
    });

    return {
      profileContext,
      signalSummary,
      lensCommentary,
      complianceWarning: 'AI-generated content for decision support only. Not financial advice.',
    };
  }

  private static buildMacroData(marketSnapshot: MarketSnapshot | null, macroAnalysis: any): string {
    const parts: string[] = [];

    if (marketSnapshot) {
      parts.push(`Market sentiment: ${marketSnapshot.sentiment}. ${marketSnapshot.summary}`);
      if (marketSnapshot.indices.length > 0) {
        parts.push('Indices: ' + marketSnapshot.indices.map(i => `${i.name} ${i.value} (${i.changePercent > 0 ? '+' : ''}${i.changePercent.toFixed(2)}%)`).join(', '));
      }
      if (marketSnapshot.volatility.vix > 0) {
        parts.push(`VIX: ${marketSnapshot.volatility.vix}`);
      }
    }

    if (macroAnalysis) {
      parts.push(`Macro analysis score: ${macroAnalysis.score}/100. ${macroAnalysis.summary || ''}`);
    }

    return parts.join('\n');
  }
}
