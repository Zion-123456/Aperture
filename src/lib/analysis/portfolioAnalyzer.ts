import { PortfolioAnalysis, StockSnapshot } from '@/types/intelligence';
import { UserProfile, PortfolioHolding, Asset } from '@/types/database';

/**
 * Portfolio Analyzer
 * Analyzes portfolio composition, performance, and allocation
 */
export class PortfolioAnalyzer {
  /**
   * Analyze a user's portfolio
   */
  static analyze(
    userProfile: UserProfile,
    holdings: PortfolioHolding[],
    assets: Asset[],
    benchmarkReturns?: { [benchmark: string]: number }
  ): PortfolioAnalysis {
    const now = new Date();
    
    // Calculate total portfolio value
    const totalValue = holdings.reduce((sum, h) => sum + h.market_value, 0);
    
    // Calculate sector allocation
    const sectorMap = new Map<string, number>();
    holdings.forEach(h => {
      const sector = h.sector || 'Other';
      sectorMap.set(sector, (sectorMap.get(sector) || 0) + h.market_value);
    });
    
    const sectorAllocation = Array.from(sectorMap.entries()).map(([sector, value]) => {
      const percentage = totalValue > 0 ? (value / totalValue) * 100 : 0;
      const targetPercentage = this.getTargetSectorAllocation(sector, userProfile);
      const deviation = targetPercentage !== undefined ? percentage - targetPercentage : 0;
      
      // Generate actionable insight
      let insight = `${sector} allocation: ${percentage.toFixed(1)}%`;
      if (targetPercentage !== undefined) {
        if (Math.abs(deviation) > 10) {
          const action = deviation > 0 ? 'reduce' : 'increase';
          insight = `${sector} exposure ${deviation > 0 ? 'exceeds' : 'falls short of'} target by ${Math.abs(deviation).toFixed(1)}%; consider ${action === 'reduce' ? 'gradual rebalancing to reduce concentration' : 'increasing exposure to align with targets'}.`;
        } else if (Math.abs(deviation) > 5) {
          insight = `${sector} allocation is ${deviation > 0 ? 'slightly above' : 'slightly below'} target by ${Math.abs(deviation).toFixed(1)}%; monitor for drift.`;
        } else {
          insight = `${sector} allocation is within target range (${percentage.toFixed(1)}% vs ${targetPercentage}%).`;
        }
      }
      
      return {
        sector,
        value,
        percentage,
        targetPercentage,
        deviation,
        insight,
      };
    });
    
    // Calculate region allocation
    const regionMap = new Map<string, number>();
    holdings.forEach(h => {
      const region = h.region || 'US';
      regionMap.set(region, (regionMap.get(region) || 0) + h.market_value);
    });
    
    const regionAllocation = Array.from(regionMap.entries()).map(([region, value]) => ({
      region,
      value,
      percentage: totalValue > 0 ? (value / totalValue) * 100 : 0,
    }));
    
    // Calculate asset type allocation
    const assetAllocation = this.calculateAssetAllocation(holdings, totalValue, userProfile.cash_allocation || 0);
    
    // Calculate risk metrics
    const riskMetrics = this.calculateRiskMetrics(holdings, assets);
    
    // Calculate concentration
    const topHoldings = holdings
      .sort((a, b) => b.market_value - a.market_value)
      .slice(0, 5)
      .map(h => ({
        ticker: h.ticker,
        name: assets.find(a => a.ticker === h.ticker)?.name || h.ticker,
        value: h.market_value,
        percentage: totalValue > 0 ? (h.market_value / totalValue) * 100 : 0,
      }));
    
    const concentrationRisk = this.assessConcentrationRisk(topHoldings);
    
    // Calculate performance vs benchmarks
    const benchmarkComparison = this.calculateBenchmarkComparison(
      holdings,
      assets,
      benchmarkReturns
    );
    
    // Generate rebalancing recommendations
    const rebalancingActions = this.generateRebalancingActions(
      sectorAllocation,
      userProfile
    );
    
    const rebalancingNeeded = rebalancingActions.length > 0;
    
    // Calculate daily change
    const dailyChange = holdings.reduce((sum, h) => {
      const asset = assets.find(a => a.ticker === h.ticker);
      if (!asset) return sum;
      return sum + (h.shares * asset.price * (asset.change / 100));
    }, 0);
    
    const dailyChangePercent = totalValue > 0 ? (dailyChange / totalValue) * 100 : 0;
    
    // Calculate total return (simplified - would need historical data for accurate calculation)
    const totalReturn = holdings.reduce((sum, h) => {
      if (h.average_cost > 0 && h.shares > 0) {
        const costBasis = h.average_cost * h.shares;
        const currentValue = h.market_value;
        return sum + ((currentValue - costBasis) / costBasis) * 100;
      }
      return sum;
    }, 0) / (holdings.length || 1);
    
    return {
      userId: userProfile.user_id,
      analyzedAt: now,
      totalValue,
      totalReturn,
      dailyChange,
      dailyChangePercent,
      sectorAllocation,
      regionAllocation,
      assetAllocation,
      beta: riskMetrics.beta,
      standardDeviation: riskMetrics.standardDeviation,
      sharpeRatio: riskMetrics.sharpeRatio,
      maxDrawdown: riskMetrics.maxDrawdown,
      valueAtRisk: riskMetrics.valueAtRisk,
      topHoldings,
      concentrationRisk,
      benchmarkComparison,
      rebalancingNeeded,
      rebalancingActions,
    };
  }
  
  /**
   * Get target sector allocation based on user profile
   */
  private static getTargetSectorAllocation(sector: string, profile: UserProfile): number | undefined {
    // Simplified target allocation based on risk tolerance
    const targets: { [key: string]: { low: number; medium: number; high: number } } = {
      'Technology': { low: 15, medium: 25, high: 35 },
      'Healthcare': { low: 15, medium: 12, high: 10 },
      'Financials': { low: 20, medium: 15, high: 12 },
      'Consumer': { low: 15, medium: 18, high: 15 },
      'Energy': { low: 10, medium: 8, high: 10 },
      'Utilities': { low: 10, medium: 5, high: 3 },
      'Real Estate': { low: 10, medium: 8, high: 5 },
      'Telecom': { low: 5, medium: 5, high: 5 },
      'Other': { low: 10, medium: 4, high: 5 },
    };
    
    const risk = profile.risk_tolerance.toLowerCase();
    const sectorTargets = targets[sector as keyof typeof targets];
    return sectorTargets?.[risk as keyof typeof sectorTargets];
  }
  
  /**
   * Calculate asset type allocation
   */
  private static calculateAssetAllocation(
    holdings: PortfolioHolding[],
    totalValue: number,
    cashAllocation: number
  ) {
    const equityValue = holdings.reduce((sum, h) => sum + h.market_value, 0);
    const cashValue = totalValue * (cashAllocation / 100);
    
    return [
      {
        type: 'equity' as const,
        value: equityValue,
        percentage: totalValue > 0 ? (equityValue / totalValue) * 100 : 0,
      },
      {
        type: 'cash' as const,
        value: cashValue,
        percentage: cashAllocation,
      },
    ];
  }
  
  /**
   * Calculate risk metrics
   */
  private static calculateRiskMetrics(holdings: PortfolioHolding[], assets: Asset[]) {
    // Simplified risk metrics calculation
    // In production, this would use historical return data
    
    let totalBeta = 0;
    let weightedBeta = 0;
    const totalValue = holdings.reduce((sum, h) => sum + h.market_value, 0);
    
    holdings.forEach(h => {
      const asset = assets.find(a => a.ticker === h.ticker);
      if (asset && asset.beta) {
        const weight = h.market_value / totalValue;
        weightedBeta += asset.beta * weight;
      }
    });
    
    // Standard deviation (simplified - would use historical data)
    const standardDeviation = 15 + (weightedBeta - 1) * 5; // Base 15%, adjusted by beta
    
    // Sharpe ratio (simplified - assumes 2% risk-free rate)
    const expectedReturn = 8 + (weightedBeta - 1) * 4; // Base 8%, adjusted by beta
    const sharpeRatio = (expectedReturn - 2) / standardDeviation;
    
    // Max drawdown (simplified estimate)
    const maxDrawdown = standardDeviation * 1.5;
    
    // Value at Risk (95% confidence, simplified)
    const valueAtRisk = totalValue * (standardDeviation / 100) * 1.65;
    
    return {
      beta: weightedBeta || 1,
      standardDeviation,
      sharpeRatio,
      maxDrawdown,
      valueAtRisk,
    };
  }
  
  /**
   * Assess concentration risk
   */
  private static assessConcentrationRisk(topHoldings: any[]): 'low' | 'medium' | 'high' {
    if (topHoldings.length === 0) return 'low';
    
    const topHoldingPct = topHoldings[0]?.percentage || 0;
    const top3Pct = topHoldings.slice(0, 3).reduce((sum, h) => sum + h.percentage, 0);
    
    if (topHoldingPct > 20 || top3Pct > 50) return 'high';
    if (topHoldingPct > 15 || top3Pct > 40) return 'medium';
    return 'low';
  }
  
  /**
   * Calculate benchmark comparison
   */
  private static calculateBenchmarkComparison(
    holdings: PortfolioHolding[],
    assets: Asset[],
    benchmarkReturns?: { [benchmark: string]: number }
  ) {
    const portfolioReturn = holdings.reduce((sum, h) => {
      const asset = assets.find(a => a.ticker === h.ticker);
      if (!asset) return sum;
      const weight = h.market_value / holdings.reduce((s, ho) => s + ho.market_value, 0);
      return sum + (asset.change * weight);
    }, 0);
    
    const benchmarks = ['S&P 500', 'NASDAQ', 'DOW'];
    
    return benchmarks.map(benchmark => ({
      benchmark,
      portfolioReturn,
      benchmarkReturn: benchmarkReturns?.[benchmark] || 0,
      excessReturn: portfolioReturn - (benchmarkReturns?.[benchmark] || 0),
    }));
  }
  
  /**
   * Generate rebalancing actions
   */
  private static generateRebalancingActions(
    sectorAllocation: any[],
    profile: UserProfile
  ) {
    const actions: any[] = [];
    const threshold = 5; // 5% deviation threshold
    
    sectorAllocation.forEach(sector => {
      if (sector.targetPercentage !== undefined && Math.abs(sector.deviation) > threshold) {
        actions.push({
          ticker: sector.sector,
          action: sector.deviation > 0 ? 'sell' : 'buy',
          targetPercentage: sector.targetPercentage,
          currentPercentage: sector.percentage,
          reason: `${sector.sector} allocation is ${sector.deviation > 0 ? 'overweight' : 'underweight'} by ${Math.abs(sector.deviation).toFixed(1)}%`,
        });
      }
    });
    
    return actions;
  }
}
