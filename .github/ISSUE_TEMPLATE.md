# Aperture — GitHub Issues

Create these issues at: https://github.com/Zion-123456/Aperture/issues

---

## Issue 1: Compare financial data providers

**Labels:** `enhancement`, `research`
**Milestone:** Next Milestone

Research and compare available financial data providers against our interface requirements:
- Polygon
- Alpha Vantage
- Finnhub
- Twelve Data
- Financial Modeling Prep (FMP)

For each provider, document:
- API endpoints available vs our `MarketDataProvider`, `NewsProvider`, `FundamentalsProvider`, `EconomicCalendarProvider`, `EarningsProvider` interfaces
- Rate limits and pricing tiers
- Data freshness and coverage
- SDK/client libraries available

Deliverable: A comparison matrix in `docs/providers/comparison.md`.

---

## Issue 2: Integrate MarketDataProvider

**Labels:** `enhancement`, `backend`
**Milestone:** Next Milestone

Implement live market data integration by connecting one or more `MarketDataProvider` implementations to `DataProviderService`.

Tasks:
- Choose primary provider(s) from Issue #1 research
- Implement/adjust provider classes under `src/lib/providers/real/`
- Add provider-specific error handling and rate-limit retries
- Update `ProviderFactory` resolution logic
- Add fallback chain if primary provider fails

Acceptance criteria:
- `DataProviderService.getStockSnapshot()` returns live data when API key is configured
- Falls back to mock data when API key is missing or provider is down
- All existing tests pass

---

## Issue 3: Integrate NewsProvider

**Labels:** `enhancement`, `backend`
**Milestone:** Next Milestone

Implement live news data integration through `NewsProvider`.

Tasks:
- Connect to chosen news API (Finnhub, NewsAPI, etc.)
- Normalize provider response into `NewsItem` / `NewsSentiment` models
- Add caching with appropriate TTL (`CacheService`)
- Expose via `DataProviderService.getNewsForTicker()` and `getMarketNews()`

Acceptance criteria:
- News items appear in generated Morning Briefs
- Sentiment aggregation works with live data
- Graceful fallback to mock news when unavailable

---

## Issue 4: Integrate FundamentalsProvider

**Labels:** `enhancement`, `backend`
**Milestone:** Next Milestone

Implement live fundamentals data through `FundamentalsProvider`.

Tasks:
- Connect to FMP / Alpha Vantage / Polygon fundamentals endpoints
- Map provider fields to `CompanyFundamentals`, `CompanyProfile`, `FinancialStatements`, `KeyRatios`
- Handle rate limits and bulk requests efficiently
- Cache fundamentals data (24h–7d TTL depending on data type)

Acceptance criteria:
- Portfolio analysis uses live fundamental metrics when available
- Valuation ratios (P/E, P/B, EV/EBITDA) are populated from live data
- Fallback to mock fundamentals when provider is unavailable

---

## Issue 5: Integrate EconomicCalendarProvider

**Labels:** `enhancement`, `backend`
**Milestone:** Next Milestone

Implement live economic calendar through `EconomicCalendarProvider`.

Tasks:
- Connect to FRED / TradingEconomics / alternative provider
- Map releases to `EconomicEvent` / `EconomicEventType`
- Implement `getEconomicEvents()` and `getEconomicIndicator()`
- Add release calendar fetching (scheduled macro events)

Acceptance criteria:
- Macro analysis module receives live economic events
- High-impact events (CPI, NFP, GDP, Fed rate decisions) are flagged correctly
- Scheduler pipeline can warm economic event cache overnight

---

## Issue 6: Test overnight scheduler

**Labels:** `testing`, `backend`
**Milestone:** Next Milestone

End-to-end test the overnight scheduling pipeline.

Tasks:
- Add a test mode to `SchedulerService` that runs with mock data
- Verify cache warming, market data batch fetch, analysis, committee engine, and brief generation
- Add health checks and alerting hooks
- Document cron/scheduling configuration for production

Acceptance criteria:
- Full pipeline runs successfully in under 5 minutes with mock data
- Errors in any stage do not crash the scheduler
- Logs clearly identify which stage failed and why

---

## Issue 7: Connect Claude API

**Labels:** `enhancement`, `ai`
**Milestone:** Next Milestone

Add Anthropic Claude as an alternative AI backend alongside Gemini.

Tasks:
- Create `ClaudeProvider` implementing the same interface as `GeminiProvider`
- Update `AiService` to support provider selection (`GEMINI_API_KEY` vs `ANTHROPIC_API_KEY`)
- Map prompt templates to Claude message format
- Add retry/backoff for Claude rate limits

Acceptance criteria:
- Toggle between Gemini and Claude via environment variable
- Morning brief generation produces comparable quality with both providers
- Fallback to simulation if both API keys are missing

---

## Issue 8: Generate first live Morning Brief

**Labels:** `milestone`, `integration`
**Milestone:** Next Milestone

Generate the first end-to-end live Morning Brief using real data and AI.

Tasks:
- Wire live `MarketDataProvider` + `NewsProvider` + `FundamentalsProvider` into `SchedulerService`
- Run `POST /api/admin/generate` with live data
- Verify all 5 lenses produce commentary
- Verify Investment Committee Engine produces recommendations
- Save brief and expose via `GET /api/brief/today`

Acceptance criteria:
- A Morning Brief is successfully generated from live market data + AI
- All sections populate without errors
- Brief is saved and viewable in the UI
