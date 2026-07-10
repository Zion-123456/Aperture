import { NewsProvider, NewsItem, NewsSentiment } from '../interfaces';

/**
 * Mock News Provider
 * Returns simulated news data for development and testing
 */
export class MockNewsProvider implements NewsProvider {
  private mockNews: NewsItem[] = [
    {
      id: '1',
      title: 'Tech stocks surge as AI adoption accelerates',
      description: 'Major technology companies reported strong earnings driven by AI investments and cloud computing growth.',
      url: 'https://example.com/news/1',
      source: 'Financial Times',
      publishedAt: new Date(Date.now() - 3600000),
      ticker: 'AAPL',
      sentiment: 'positive',
      relevanceScore: 0.9,
    },
    {
      id: '2',
      title: 'Federal Reserve signals potential rate pause',
      description: 'The Federal Reserve indicated it may pause interest rate hikes amid cooling inflation data.',
      url: 'https://example.com/news/2',
      source: 'Reuters',
      publishedAt: new Date(Date.now() - 7200000),
      sentiment: 'positive',
      relevanceScore: 0.85,
    },
    {
      id: '3',
      title: 'Energy sector faces headwinds from oil price volatility',
      description: 'Oil prices fluctuated sharply this week as geopolitical tensions and supply concerns impact the market.',
      url: 'https://example.com/news/3',
      source: 'Bloomberg',
      publishedAt: new Date(Date.now() - 10800000),
      ticker: 'XOM',
      sentiment: 'negative',
      relevanceScore: 0.8,
    },
  ];

  async getNewsForTicker(ticker: string, limit: number = 10): Promise<NewsItem[]> {
    // Return news items that match the ticker or general market news
    const tickerNews = this.mockNews.filter(n => n.ticker === ticker.toUpperCase());
    const generalNews = this.mockNews.filter(n => !n.ticker);
    
    return [...tickerNews, ...generalNews].slice(0, limit);
  }

  async getMarketNews(limit: number = 10): Promise<NewsItem[]> {
    return this.mockNews.slice(0, limit);
  }

  async getNewsSentiment(ticker: string): Promise<NewsSentiment | null> {
    const news = await this.getNewsForTicker(ticker, 50);
    
    if (news.length === 0) {
      return null;
    }

    const positiveCount = news.filter(n => n.sentiment === 'positive').length;
    const negativeCount = news.filter(n => n.sentiment === 'negative').length;
    const neutralCount = news.filter(n => n.sentiment === 'neutral').length;
    
    const averageScore = (positiveCount - negativeCount) / news.length;
    
    let overall: 'positive' | 'negative' | 'neutral' = 'neutral';
    if (averageScore > 0.2) overall = 'positive';
    else if (averageScore < -0.2) overall = 'negative';

    return {
      ticker: ticker.toUpperCase(),
      overall,
      score: averageScore,
      articleCount: news.length,
      positiveCount,
      negativeCount,
      neutralCount,
      averageScore,
      timestamp: new Date(),
    };
  }

  async isAvailable(): Promise<boolean> {
    return true;
  }
}
