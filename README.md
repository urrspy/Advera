# ADVERE

**Don't just measure influence. Measure trust.**

ADVERE is a B2B influencer discovery, rating and advertising-transparency platform. Brands discover creators, compare them on **advertising compliance** (how reliably sponsored videos are disclosed as ads) alongside reach and engagement, and review creators after completed sponsored collaborations.

- **Challenge code:** M1 — Influencers who don't say #ad
- **Live application:** https://advere.vercel.app
- **Repository:** https://github.com/urrspy/advere

> All influencers, brands, campaigns and reviews in this prototype are **fictional demonstration data**. Compliance scores are brand-submitted assessments, not legal certification. Real YouTube metadata shown in the Video Evidence Checker is never attached to these fictional profiles.

---

## The marketing problem

Brands work with dozens of creators but cannot control whether paid posts are labelled as ads, yet the brand carries the legal and reputational risk. Existing influencer platforms rank creators mainly by followers, engagement and reach, so a creator who routinely hides sponsorships can look like the best choice.

**How might we help a brand choose and manage its creators so that its ads are honest and still work?**

## Our solution

ADVERE adds **accountability** as a measurable selection criterion:

1. **Advertising compliance score.** Correctly disclosed sponsored videos ÷ total reviewed sponsored videos × 100. The score is calculated across all of a creator's collaborations and weighted by video, not by averaging campaign percentages. Example: 9/10 + 1/2 = 10/12 = 83.3%.
   - 90–100% Excellent · 75–<90% Reliable · 50–<75% Moderate risk · <50% High risk · no data = "Not yet rated"
2. **Experience category.** Based only on sponsored videos recorded on ADVERE: Beginner (0–10), Emerging (11–25), Experienced (26–50), Professional (51–100), Expert (101+). Experience is kept separate from compliance, so a 9-video creator at 100% ranks above a 105-video creator at 45%.
3. **Performance scores.** Brand guidelines, content quality, communication, timeliness and satisfaction are each rated 1–5 stars, and each score is average ÷ 5 × 100. These are shown separately and **never** inflate compliance.
4. **Brand reviews.** After a campaign, a company reviews the creator. Every score, category and dashboard figure recalculates instantly from the underlying records.
5. **Video Evidence Checker.** Paste a YouTube or Shorts URL to fetch real public metadata through the **YouTube Data API v3** (server-side). A disclosure assistant scans the description for terms such as `#ad`, `#sponsored`, "paid partnership" and "sponsored by". Keyword detection is supporting evidence only; the brand's own assessment decides the review.

## Main features

| Page | What it does |
|---|---|
| Landing (`/`) | Value proposition, live dashboard preview, demo statistics calculated from the dataset, how it works, benefits |
| Dashboard (`/dashboard`) | KPI cards, compliance distribution chart, top performers, recent collaborations and reviews |
| Discover (`/discover`) | Searchable, filterable, sortable directory of 16 creators (table on desktop, cards on mobile) |
| Profile (`/influencers/:id`) | Compliance ring, disclosed/undisclosed counts, performance bars, collaboration history, Video Evidence Checker |
| Submit review (`/review`) | Validated form with star ratings, a live preview of the updated compliance and experience, duplicate prevention and an optional evidence checker |
| My collaborations (`/collaborations`) | All reviewed campaigns, filterable by company |
| AI Compliance Check (`/compliance-check`) | Brands post a rulebook PDF. Creators check a YouTube link or a pasted caption against it, and Google Gemini returns a score, rule-by-rule findings, fixes and a suggested disclosure |
| Apply as influencer (`/apply`) | Creators connect YouTube, TikTok and Instagram. An automated eligibility check compares them with each platform's published monetisation thresholds; YouTube subscriber and upload counts are verified live with `channels.list`. Approved creators join as "Not yet rated" |

**Reset demo data** (bottom of the sidebar) restores the original dataset after a confirmation, so the live demo is reproducible.

## Technology stack

React 18 · TypeScript · Vite 5 · Tailwind CSS 3 · React Router 6 · Recharts · Lucide React · Vercel (static hosting + serverless function; Cloudflare Pages Function also included) · LocalStorage (data) · Vitest (unit tests).

## API integrations

| API | Where | Notes |
|---|---|---|
| YouTube Data API v3 `videos.list` (`part=snippet,statistics`) | `api/youtube.ts` (shared logic) → Vercel function (`api/`) / Cloudflare Pages Function (`functions/`) | Key read from `YOUTUBE_API_KEY` on the server only. 6 s timeout, ID validation, quota/not-found handling. |
| YouTube oEmbed (public, no key) | same function, fallback | Used automatically when the key is missing, the quota is exceeded or the Data API fails. Returns title, channel and thumbnail only, and the UI says that description analysis is unavailable. |
| Manual evidence | Review form | If both APIs fail, the URL can still be attached as manual evidence. |
| Google Gemini API `generateContent` (PDF inline + text) | `api/compliance-check.ts` | Reads the brand PDF and the content text and returns structured JSON. Key in `GEMINI_API_KEY` (server only). Model fallback order: `gemini-3.5-flash-lite`, `gemini-3.6-flash`, `gemini-3.5-flash`; override with `GEMINI_MODEL`. |
| YouTube Data API v3 `channels.list` (`forHandle`) | `api/youtube-channel.ts` | Live channel verification for creator applications (subscribers, videos, views). |

The browser only calls `/api/youtube?id=…`. The key never appears in client code or the bundle. During `npm run dev`, a small Vite middleware serves the same handler locally.

## Data layer

- **LocalStorage provider** (`src/services/localStore.ts`), labelled in the UI as *Local demo mode*. Data persists across refreshes in one browser and is **not** shared between users or devices.
- One central store (`src/services/store.tsx`) feeds every page, and all statistics are derived in `src/lib/scoring.ts`, so nothing is hardcoded or duplicated.
- **Supabase**: a schema with constraints, a derived stats view and Row Level Security is in `supabase/schema.sql`, but it is **not connected**. Making public writes secure needs brand authentication, which did not fit the 3-hour window.

## Installation

```bash
npm install
cp .env.example .env    # then paste your YouTube key into .env (never commit it)
npm run dev             # http://localhost:5173
npm test                # unit tests for scoring, experience, URL parsing, disclosure detection
npm run build
```

### Environment variables

| Variable | Required | Purpose |
|---|---|---|
| `YOUTUBE_API_KEY` | Optional (oEmbed fallback without it) | Server-side YouTube Data API v3 key |
| `GEMINI_API_KEY` | Required for the AI Compliance Check | Server-side Google Gemini key (aistudio.google.com) |
| `GEMINI_MODEL` | Optional | Overrides the Gemini model |
| `VITE_SUPABASE_URL` | No (not connected) | Reserved for future Supabase integration |
| `VITE_SUPABASE_PUBLISHABLE_KEY` | No (not connected) | Reserved; publishable key only, never the service-role key |

### Getting a YouTube Data API key

1. Open console.cloud.google.com and create a project.
2. Go to APIs & Services → Library and enable **YouTube Data API v3**.
3. Go to APIs & Services → Credentials → Create credentials → API key. Restrict the key to YouTube Data API v3.
4. Put it in `.env` locally and in Vercel → Project → Settings → Environment Variables as `YOUTUBE_API_KEY`.

## Deployment (Vercel)

The live app is hosted on **Vercel**. `api/youtube.ts` runs as a Vercel serverless function, so the key stays on the server.

1. Go to vercel.com → **Add New → Project** and import `urrspy/advere`. The framework preset is detected as **Vite** (build `npm run build`, output `dist`).
2. Under Project → Settings → Environment Variables, add `YOUTUBE_API_KEY` for Production (and Preview), then redeploy.
3. `vercel.json` rewrites every non-`/api/` route to `index.html`, so refreshing nested routes such as `/influencers/inf-01` works.
4. To verify: open `/`, `/discover` and `/influencers/inf-01` and refresh each one. Then open `/api/youtube?id=dQw4w9WgXcQ` and check that it returns JSON with `"source":"youtube-data-api"`.

**Cloudflare Pages alternative:** `functions/api/youtube.ts` is a Pages Function that uses the same lookup logic. Use build command `npm run build`, output `dist`, and add `YOUTUBE_API_KEY` as a secret.

## Demonstration scenario

1. Click **Reset demo data** in the sidebar.
2. Open **Lina Marković**: 50 reviewed videos, 48 disclosed, **96%**, **Experienced**.
3. Go to **Submit Review** and click **Fill demo example**, which enters Arcline Audio, "Holiday Sound Series", 10 videos with 4 disclosed. The live preview shows 96% → **86.7%** and Experienced → **Professional**.
4. Submit. You are redirected to the updated profile: 60 videos, 52 disclosed, 86.7%, Professional. The dashboard KPIs and Discover ranking update as well.
5. Submitting the same company, influencer and campaign again is rejected as a duplicate.
6. In the profile's **Video Evidence Checker**, paste any public YouTube URL to show live API data and disclosure detection.

## Marketing theory connections

### PESTEL — Legal
Advertising law (for example the EU Unfair Commercial Practices Directive and national consumer-protection and advertising codes) requires commercial content to be identifiable. ADVERE turns this legal factor into an operational metric. Brands see each creator's disclosure record before contracting, which reduces regulatory and reputational exposure.

### Task environment — Creators as business partners
Creators are external partners in the brand's task environment, comparable to suppliers. ADVERE supports partner **selection** (discover and compare), **evaluation** (reviews after each campaign) and **management** (collaboration history, risk flags).

### Value Proposition Canvas

| Segment | Customer jobs | Pains | Gains | How ADVERE addresses it |
|---|---|---|---|---|
| **Brand** | Find suitable influencers; manage campaigns; protect reputation; achieve marketing goals | Uncertain creator reliability; compliance risk; reputational damage; slow manual vetting | Trustworthy partnerships; better decisions; comparable data; less uncertainty | Compliance score, risk classes, filters and sorting, dashboard, reviews |
| **Creator** | Win partnerships; build professional reputation; earn from sponsorships | Hard to prove reliability; competition on follower count alone; unclear brand expectations | Recognition for transparency; visibility to brands; more opportunities for responsible creators | Small, transparent creators rank highly; experience shown separately from compliance; structured feedback |
| **Follower** | Discover products; consume trustworthy content; make informed purchases | Hidden advertising; misleading recommendations; lack of transparency | Clearly disclosed ads; transparency; informed purchases | Brands are incentivised to pick creators who disclose |

## Known limitations

- Data is stored in LocalStorage per browser, so it is not shared. Supabase is designed but not connected.
- Company verification is **simulated**. New reviews are labelled "Simulated verification".
- Disclosure detection scans only the YouTube description. Verbal, on-screen or platform-label disclosures are not detected, so a brand must assess them.
- Only YouTube is supported by the evidence checker. Instagram and TikTok have no comparable free public API.
- Creator applications: TikTok and Instagram have no free public API, so their figures are self-reported and labelled as pending manual review. YouTube watch hours are private, so they are self-reported too. The eligibility check is rule-based, not AI.
- AI Compliance Check: the AI reads text only (title, description, caption) and cannot watch videos, so spoken or on-screen rules are marked "cannot verify". The results are guidance, not legal advice, and scores can vary slightly between runs because model output is not deterministic. Rulebooks are stored in the browser (demo), and the free Gemini tier can be busy at peak times.
- There is no authentication or multi-brand accounts. "My collaborations" uses a company filter instead.

## Team

- _Team member 1 — role_
- _Team member 2 — role_
- _Team member 3 — role_

Built for the ISM University marketing hackathon, December 2026. See `BUILD_LOG.md` for the development log.
