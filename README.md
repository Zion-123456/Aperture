# Aperture — AI Investing Copilot (MVP)

> **Aperture** is a Progressive Web App that delivers a personalized morning investing brief — top opportunities, key risks, and a recommended next action — through five distinct investment philosophy lenses.

---

## ⚡ Quick Start (Zero configuration required)

```bash
# 1. Install dependencies (already done if you're seeing this)
npm install

# 2. Start the dev server
npm run dev

# 3. Open http://localhost:3000
#    Click "Quick Demo Access" on the auth screen — no credentials needed.
```

The app runs entirely in **Simulation Mode** with no API keys. All data is stored in `src/lib/db/local_store.json` (auto-created on first run).

---

## Current Status

### Completed
- Responsive PWA UI
- Backend Intelligence Engine
- Investment Committee Engine
- Morning Brief Generator
- Dependency Injection Architecture
- Provider Interfaces
- Scheduler
- PromptContextBuilder

### Next Milestone
- Financial Data Provider Integration
- Live Morning Brief Generation
- Claude Integration

---

## 📱 PWA Installation

| Platform | Instructions |
|----------|-------------|
| **Android Chrome** | Tap the ⋮ menu → "Add to Home Screen" |
| **iOS Safari** | Tap Share → "Add to Home Screen" |
| **Desktop Chrome/Edge** | Click the install icon in the address bar |

Offline support: the **last fetched daily brief** and the app shell are cached by the service worker. Users can read their morning brief even on a slow or absent connection.

---

## 🗂 Project Structure

```
src/
├── app/
│   ├── page.tsx               # Landing page
│   ├── auth/page.tsx          # Login / Sign-up
│   ├── onboarding/page.tsx    # 3-step questionnaire
│   ├── dashboard/page.tsx     # Main daily brief view
│   ├── watchlist/page.tsx     # Ticker management
│   ├── lenses/page.tsx        # Lens comparison matrix
│   ├── settings/page.tsx      # Profile + notifications
│   ├── admin/page.tsx         # Pipeline controls + audit logs
│   ├── brief/[id]/page.tsx    # Historical brief detail
│   └── api/                   # Next.js API routes
│       ├── onboard/
│       ├── dashboard/
│       ├── brief/today/
│       ├── watchlist/
│       ├── feedback/
│       ├── logs/
│       └── admin/{review,generate}/
├── components/
│   ├── Navigation.tsx          # Desktop header + mobile tab bar
│   └── PwaRegister.tsx         # Service worker registration
├── lib/
│   ├── ai/
│   │   ├── prompts.ts          # LLM prompt templates (5 pipeline stages)
│   │   └── service.ts          # AI orchestrator (Gemini or Simulation)
│   ├── constants/
│   │   └── lenses.ts           # Shared lens definitions
│   └── db/
│       ├── localDb.ts          # File-based local database engine
│       ├── supabase.ts         # Supabase client (optional)
│       └── repo.ts             # Unified async repository
└── types/
    └── database.ts             # TypeScript schema types
public/
├── manifest.json               # PWA manifest
├── sw.js                       # Service worker
├── icon-192.png                # PWA icons
└── icon-512.png
supabase_schema.sql             # Postgres migration for production
```

---

## 🔧 Environment Variables

Copy `.env.local` and fill in values. **All are optional** — the app works without any of them.

| Variable | Purpose | Required |
|----------|---------|----------|
| `GEMINI_API_KEY` | Enables live AI analysis via Gemini | Optional |
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase project URL | Optional |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase anon/public key | Optional |

---

## 🤖 AI Pipeline (5 Stages)

When `GEMINI_API_KEY` is set, the `/api/admin/generate` endpoint runs:

1. **Profile Summarizer** — Converts the user's questionnaire into a concise risk context.
2. **Signal Summarizer** — Aggregates asset prices, raw signals, and macro data.
3. **Lens Commentary Generator** — Produces 2–3 sentence commentary for each of the 5 lenses.
4. **Recommendation Composer** — Combines lens outputs into a structured JSON brief.
5. **Safety Checker** — Validates tickers, removes return-guarantee language, flags violations.

Without a key, a **context-aware Simulation Pipeline** generates realistic briefs tailored to the user's risk profile.

---

## 🏦 Investment Lenses

| Lens | Philosophy |
|------|-----------|
| **Long-term Value** | ROIC, moats, margin of safety |
| **Growth** | TAM expansion, disruptive tech |
| **Africa-focused** | Mobile-first emerging markets |
| **Risk-off / Defensive** | Capital preservation, low beta |
| **Momentum** | MA breakouts, RSI, volume trends |

---

## 🚀 Deploying to Production

### Vercel (recommended)
```bash
npm i -g vercel
vercel --prod
```
Set your environment variables in the Vercel project dashboard.

### Supabase
1. Create a new Supabase project.
2. Paste `supabase_schema.sql` into the SQL editor and run it.
3. Set `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` in Vercel.

---

## ⚖️ Compliance & Safety

- Every AI output is clearly labelled as AI-generated.
- A compliance disclaimer appears on every page that displays AI content.
- All prompts and raw outputs are stored in the audit log (`/admin`).
- No trading is executed. No broker integrations. Decision-support only.
- Guardrails block hallucinated tickers and return-guarantee language.

---

## 🗓 Extending the MVP

| Feature | Extension Point |
|---------|----------------|
| Real market data | Replace `localDb.ts` seed assets with a market data API call in `/api/admin/generate` |
| Scheduled daily job | Add a Vercel Cron Job hitting `POST /api/admin/generate` at 06:00 |
| Email briefs | Integrate Resend / SendGrid in the generate route |
| Supabase Auth | Replace the mock auth flow in `auth/page.tsx` with `supabase.auth.signIn` |
| Real-time prices | Add a WebSocket feed alongside the static asset table |
