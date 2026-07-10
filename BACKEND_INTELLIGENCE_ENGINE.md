# Aperture Backend Intelligence Engine

## Overview

The Backend Intelligence Engine is a sophisticated system designed to prepare structured investment briefings for users before any AI model generates natural-language summaries. The engine processes market data, analyzes portfolios, generates recommendations, and produces structured Morning Brief objects that can be consumed by AI systems.

## Architecture

### Data Pipeline

```
Data Sources → Normalization Layer → Database → Analysis Engine → Recommendation Engine → Morning Brief Object → AI Layer (future)
```

### Components

#### 1. Database Schema (`prisma/schema.prisma`)

The database schema extends the existing Supabase schema with additional tables for the intelligence pipeline:

**Core Tables:**
- `UserProfile` - Extended with cash allocation, currency, preferred markets, and investment lens
- `PortfolioHolding` - Individual portfolio positions with cost basis and current valuation
- `Asset` - Market data including price, beta, P/E ratio, dividend yield
- `CompanyFundamental` - Detailed company financial metrics

**Analysis Tables:**
- `AnalysisResult` - Structured analysis results from various analyzers
- `MarketEvent` - Company-specific market events (earnings, guidance, regulatory)
- `EarningsEvent` - Detailed earnings reports with surprises
- `EconomicEvent` - Macroeconomic indicators (interest rates, inflation, GDP)

**Output Tables:**
- `Recommendation` - Structured investment recommendations with confidence levels
- `MorningBrief` - Complete daily brief objects for AI consumption
- `AIReasoning` - AI reasoning chain (for Phase 2)
- `RecommendationHistory` - Historical recommendation tracking

**System Tables:**
- `PipelineExecution` - Pipeline execution logs and monitoring
- `DataProvider` - External data provider configuration

#### 2. Normalized Data Models (`src/types/intelligence.ts`)

Provider-agnostic interfaces for data exchange:

- `MarketSnapshot` - Aggregated market data at a point in time
- `StockSnapshot` - Individual stock data with comprehensive metrics
- `EconomicEvent` - Macroeconomic data points
- `EarningsEvent` - Company earnings reports
- `PortfolioAnalysis` - Structured portfolio analysis
- `MarketSentiment` - Aggregated sentiment analysis
- `Recommendation` - Structured investment recommendations
- `MorningBrief` - Complete structured morning brief

#### 3. Analysis Engine (`src/lib/analysis/`)

Modular analysis system with single-responsibility analyzers:

**Portfolio Analyzer** (`portfolioAnalyzer.ts`)
- Analyzes portfolio composition, performance, and allocation
- Calculates sector, region, and asset type allocation
- Computes risk metrics (beta, standard deviation, Sharpe ratio)
- Generates rebalancing recommendations

**Risk Analyzer** (`riskAnalyzer.ts`)
- Assesses portfolio risk levels
- Calculates concentration risk
- Evaluates volatility exposure
- Provides risk alignment with user tolerance

**Diversification Analyzer** (`diversificationAnalyzer.ts`)
- Measures portfolio diversification across sectors and regions
- Calculates Herfindahl-Hirschman Index (HHI)
- Identifies concentration risks
- Generates diversification improvement recommendations

**Market Event Analyzer** (`marketEventAnalyzer.ts`)
- Analyzes market events and their portfolio impact
- Prioritizes events by relevance to user's holdings
- Generates event-based recommendations

**Macro Analyzer** (`macroAnalyzer.ts`)
- Analyzes macroeconomic indicators
- Assesses economic cycle (expansion, recovery, slowdown, recession)
- Evaluates inflation and interest rate trends
- Generates macro-based investment recommendations

**Watchlist Analyzer** (`watchlistAnalyzer.ts`)
- Analyzes watchlist quality and opportunities
- Identifies top opportunities based on valuation and performance
- Generates watchlist recommendations

#### 4. Recommendation Engine (`src/lib/engine/recommendationEngine.ts`)

Generates structured investment recommendations:

- **Portfolio-level recommendations** - Based on risk, diversification, and macro analysis
- **Asset-specific recommendations** - Based on individual asset metrics and performance
- **Watchlist recommendations** - Based on opportunity scoring
- **Confidence calculation** - Aggregates analysis consistency and recommendation strength

**Recommendation Structure:**
```typescript
{
  actionType: 'BUY' | 'SELL' | 'HOLD' | 'WAIT' | 'REBALANCE' | 'AVOID' | 'WATCH',
  confidence: number (0-100),
  supportingEvidence: [{ category, point, strength }],
  keyRisks: [{ risk, probability, impact }],
  rationale: string,
  targetPrice?: number,
  timeHorizon?: string
}
```

#### 5. Morning Brief Generator (`src/lib/engine/morningBriefGenerator.ts`)

Orchestrates all components to generate complete Morning Brief objects:

**Morning Brief Structure:**
```typescript
{
  date: Date,
  userId: string,
  recommendation: { action, confidence, rationale },
  marketSummary: { snapshot, sentiment, keyEvents, summary },
  portfolioSummary: { analysis, summary, actions },
  topOpportunity?: { ticker, name, reason, entryPoint, timeframe },
  biggestRisk?: { type, description, mitigation },
  researchCompleted: { newsArticlesAnalyzed, earningsReportsReviewed, ... },
  investmentCommittee: { consensus, dissentingViews, overallSentiment },
  actionChecklist: string[],
  questionsAnswered: [{ question, answer, confidence }],
  weekAhead: { events, focusAreas },
  thoughtProcess: { steps, confidence, alternativeConsidered },
  riskFlags: string[],
  sourceCitations: string[]
}
```

#### 6. Service Layer (`src/lib/services/`)

Business logic layer with single-responsibility services:

**Market Service** (`marketService.ts`)
- Fetches and normalizes market data
- Provides stock snapshots and market snapshots
- Manages economic events
- Updates asset prices

**Portfolio Service** (`portfolioService.ts`)
- Manages portfolio holdings (CRUD operations)
- Runs portfolio analysis
- Provides portfolio summaries

**Analysis Service** (`analysisService.ts`)
- Orchestrates all analysis modules
- Runs individual or combined analysis
- Provides analysis results

**Recommendation Service** (`recommendationService.ts`)
- Generates recommendations
- Provides primary recommendations
- Manages recommendation history

**Brief Service** (`briefService.ts`)
- Generates morning briefs
- Retrieves briefs by date
- Provides brief summaries and week-ahead information

**Scheduler Service** (`schedulerService.ts`)
- Manages daily pipeline execution
- Schedules brief generation at specified times
- Provides manual trigger capabilities
- Monitors pipeline execution

#### 7. API Endpoints (`src/app/api/intelligence/`)

RESTful API endpoints for intelligence engine operations:

**Brief Endpoints:**
- `GET /api/intelligence/brief/today` - Get today's morning brief

**Portfolio Endpoints:**
- `GET /api/intelligence/portfolio` - Get portfolio analysis
- `POST /api/intelligence/portfolio` - Add portfolio holding

**Recommendation Endpoints:**
- `GET /api/intelligence/recommendation` - Get recommendations

**Analysis Endpoints:**
- `GET /api/intelligence/analysis` - Get analysis results
- `GET /api/intelligence/analysis?type=<type>` - Get specific analysis

**Week Ahead Endpoints:**
- `GET /api/intelligence/week-ahead` - Get week ahead information

**Scheduler Endpoints:**
- `GET /api/intelligence/scheduler/status` - Get scheduler status
- `POST /api/intelligence/scheduler/status` - Trigger pipeline manually

#### 8. Scheduler (`src/lib/scheduler/`)

Automated pipeline execution:

- **Daily scheduling** - Runs at 6 AM daily (configurable)
- **Manual triggers** - Can trigger pipeline for specific users or all users
- **Status monitoring** - Provides scheduler status
- **Error handling** - Logs failures and continues with other users

**Pipeline Steps:**
1. Fetch latest market data
2. Get all users
3. For each user:
   - Run all analysis modules
   - Generate recommendations
   - Generate morning brief
   - Save to database

#### 9. Seed Data (`src/lib/seed/data.ts`)

Development and testing data:

- Sample assets (AAPL, MSFT, GOOGL, AMZN, NVDA, TSLA, META, JPM, JNJ, V)
- Demo user profile with realistic preferences
- Sample portfolio holdings
- Initialization function for seeding database

## Design Principles

### SOLID Principles

- **Single Responsibility** - Each analyzer and service has one clear purpose
- **Open/Closed** - New analyzers can be added without modifying existing code
- **Liskov Substitution** - Data provider interfaces allow swapping implementations
- **Interface Segregation** - Focused interfaces for specific data types
- **Dependency Inversion** - Services depend on abstractions (interfaces) not concrete implementations

### Architecture Patterns

- **Service Layer Pattern** - Business logic separated from API and data layers
- **Strategy Pattern** - Different analysis strategies for different analysis types
- **Factory Pattern** - Morning Brief generator assembles components
- **Repository Pattern** - Data access abstraction (existing repo pattern)

### Code Quality

- **Strong Typing** - Comprehensive TypeScript interfaces
- **Clean Structure** - Organized by feature and responsibility
- **No Duplication** - Shared utilities and common patterns
- **Meaningful Comments** - Clear documentation of complex logic
- **Error Handling** - Try-catch blocks with logging

## Integration with Existing System

### Database Integration

The engine extends the existing Supabase schema:
- Existing tables (`user_profiles`, `assets`, `daily_briefs`, etc.) are preserved
- New tables add intelligence engine functionality
- Existing repo pattern is extended for new data types

### API Integration

New API endpoints follow existing patterns:
- Located in `src/app/api/intelligence/`
- Use Next.js App Router conventions
- Return JSON responses with error handling
- Follow existing authentication patterns (to be integrated)

### Frontend Integration

The engine provides structured data for the frontend:
- Morning Brief objects can be consumed by existing brief display components
- Portfolio analysis can enhance portfolio pages
- Recommendations can be displayed on dashboard
- Analysis results can provide insights for settings page

## Future Enhancements

### Phase 2: AI Integration

- **AI Reasoning** - Store and retrieve AI reasoning chains
- **Natural Language Generation** - Convert structured briefs to natural language
- **Multi-turn Conversations** - Enable Q&A about briefs

### Data Provider Integration

- **Real Market Data** - Integrate with market data APIs (Alpha Vantage, Yahoo Finance)
- **Real News** - Integrate with news APIs (NewsAPI, Bloomberg)
- **Real Economic Data** - Integrate with economic data APIs (FRED, ECB)

### Advanced Features

- **Backtesting** - Test recommendations against historical data
- **Performance Tracking** - Track recommendation outcomes
- **Custom Lenses** - User-defined investment philosophies
- **Alert System** - Real-time alerts for significant events

## Testing

### Unit Tests

Test individual components:
- Analyzer logic (risk calculations, diversification metrics)
- Recommendation generation rules
- Service layer methods

### Integration Tests

Test component interactions:
- Full pipeline execution
- API endpoint responses
- Database operations

### Seed Data Testing

Use seed data for:
- Development testing
- API validation
- UI development

## Deployment

### Environment Variables

Required environment variables:
- `DATABASE_URL` - Database connection string
- `ENABLE_SCHEDULER` - Enable/disable scheduler (default: true)
- `GEMINI_API_KEY` - For AI integration (Phase 2)

### Initialization

1. Run database migrations: `npx prisma migrate dev`
2. Seed initial data: Call `initializeSeedData()`
3. Start scheduler: Call `initializeScheduler()`

### Monitoring

- Pipeline execution logs
- Error tracking and alerting
- Performance metrics
- Data quality checks

## Conclusion

The Backend Intelligence Engine provides a robust, scalable foundation for generating structured investment briefings. Its modular architecture allows for easy extension and integration with various data providers and AI systems. The engine prepares all necessary facts and analysis before any AI model generates natural-language summaries, ensuring accurate and comprehensive investment guidance.
