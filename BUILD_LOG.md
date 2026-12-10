# ADVERE — Build log

Challenge M1 · Hackathon 10 December 2026 · Times are Europe/Vilnius (EET).
Only real events are recorded here.

## AI tools used
- **Google Gemini API** (model `gemini-3.5-flash-lite`, with fallbacks), used *inside the product* for the AI Compliance Check.
- **Claude (Anthropic), Claude app with an agentic cloud workspace.** Wrote the code, data model, documentation and SQL schema from the team's full specification prompt (summary: build ADVERE as a deployable React/TS/Vite app for challenge M1 with compliance scoring, experience categories, reviews, YouTube Data API evidence checking with an oEmbed fallback, LocalStorage fallback, README and build log).

## Log

Time | Task | Tool used | Result | Issues and solutions
---|---|---|---|---
09:35 | Received full specification; planned architecture | Claude | Plan: Vite + React + TS + Tailwind, central store, Vercel function for YouTube | —
09:36 | Checked build environment | Claude (cloud shell, Mac bridge) | Node 22 available | npm registry blocked in Claude's cloud workspace and in the Mac's sandboxed VM (HTTP 403). Decision: Claude writes code; `npm install`, build and git push run in the team's own macOS Terminal; Vercel installs dependencies itself.
09:37 | Sent team manual setup steps (YouTube key, GitHub repo, Vercel) | Claude | Team works on accounts in parallel | API key kept out of chat; goes directly into `.env` and Vercel
09:38 | Project scaffold: package.json, TS configs, Tailwind theme (brand palette), vercel.json SPA rewrite excluding /api | Claude | Done | —
09:39 | Data model and scoring library (`src/lib/scoring.ts`): video-weighted compliance, classes, experience categories, performance scores, preview | Claude | Done | Duplicate collaboration IDs de-duplicated before summing
09:40 | Fictional dataset: 16 influencers, 12 brands, 40 collaborations, 40 reviews | Claude | Demo influencer Lina Marković set to 50 videos / 48 disclosed = 96%, Experienced | Popular creators given low compliance and small creators high compliance on purpose
09:41 | Decision: Supabase not connected live | Claude | LocalStorage provider with Reset; Supabase schema with RLS documented | Secure writes need auth, which is too slow for 3 h; documented fallback used as specified
09:42–09:46 | Store, YouTube API function (Data API v3 then oEmbed fallback, 6 s timeout), disclosure assistant, all pages and components | Claude | Landing, Dashboard, Discover, Profile, Submit Review, Collaborations | —
09:46 | Static checks in Claude workspace | Claude + TypeScript 6 with stub types | No logic type errors in app code; API function type-checks with Node types | Full `tsc -b` with real React types still to run on the Mac
09:46 | Unit tests (scoring, experience boundaries, demo scenario, URL parsing, disclosure detection) run with Node's built-in TS support | Claude | 10/10 passed | Vitest itself runs after `npm install`
09:46 | Verified dataset maths | Claude | 677 videos, 464 disclosed, 68.5% platform average; all categories present; one influencer "Not yet rated" | —
09:47 | README, Supabase schema, build log | Claude | Done | —
09:50–09:57 | Team ran `npm install`, `npm test`, `npm run build` on macOS | npm, Vite | Build succeeded | Vite warned about a >500 kB chunk; fixed with `manualChunks` (react / recharts split)
09:59–10:10 | First push to GitHub | git, GitHub | Push succeeded after setup | Account password rejected, so a classic personal access token was created. A token was accidentally exposed in chat, revoked and replaced. The first repo had leftover history, so the team chose the final repo `urrspy/advere`
10:17 | Added Cloudflare Pages Function alternative; refactored YouTube lookup into a shared `lookupVideo()` | Claude | Same logic for Vercel and Cloudflare | —
10:19–10:31 | Team deployed on Vercel; local project pushed to `urrspy/advere` replacing an outdated uploaded snapshot | git, Vercel | Repo verified: correct files, no `.env` | Uploaded `.tar.gz` snapshot was older than the working copy
10:35–10:44 | YouTube Data API v3 key created (restricted to YouTube Data API v3) and added to Vercel env vars | Google Cloud, Vercel | Confirmed working in production at 11:16 | Key never committed or shared in chat
10:44–10:50 | Redesign: black + lime visual identity, landing copy shortened about 50%, dark hero and "Why ADVERE" section reduced to four short benefits, subtle fade/hover animations | Claude | All pages re-themed through Tailwind tokens; functionality unchanged | Team feedback: landing page had too much text
11:04–11:09 | "Apply as influencer" (/apply): live YouTube channel lookup (channels.list forHandle) and automated eligibility check against published monetisation thresholds (YouTube Partner Program, TikTok Creator Rewards, Instagram Creator Marketplace); approved applicants are added as "Not yet rated" | Claude, Web search for current thresholds | Tested in local browser: TikTok application → "Eligible, pending manual review" → profile published with self-reported badge; channel endpoint without key returns a clear 503 and the video endpoint falls back to oEmbed | TikTok/Instagram have no free public API, so their figures are labelled self-reported. Labelled as an automated rule-based check, not AI. 5 new unit tests pass
11:15 | Pushed redesign + creator applications; Vercel redeployed | git, Vercel | Live at advere.vercel.app | —
11:16 | Production API test | Claude (built-in browser) | `/api/youtube` returned `source: youtube-data-api` (key works); invalid ID → 400 | `/api/youtube-channel` crashed (FUNCTION_INVOCATION_FAILED): Vercel's ESM runtime needs `.js` on relative imports. Fixed with `./youtube.js`
11:20 | Pushed fix and retested | Claude (built-in browser) | Channel lookup works: real channel → 200 with live stats; unknown handle → 404; invalid handle → 400 | —
11:21–11:22 | Production end-to-end demo test | Claude (built-in browser) | All checks passed (see Testing results) | Sidebar is a mobile menu in narrow windows; reset is reachable from the menu
11:24–11:27 | Fixed Discover filter layout: compliance slider overflowed its box | Claude (built-in browser) | Slider uses a double-width slot; checked at 1440px and 1100px; no clipped labels | Team spotted the overflow in a screenshot
11:28 | Dashboard "Top-performing influencers" now filterable by experience level (All / Beginner / Emerging / Experienced / Professional / Expert) | Claude (built-in browser) | Tested locally: each tab lists only that level, ranked by compliance | Shows a message when a level has no rated creators
11:32–11:33 | Submit Review: replaced the influencer dropdown with a search-as-you-type picker (name or @handle, keyboard navigation, shows platform, followers and compliance) to scale to thousands of creators | Claude (built-in browser) | Tested locally: typing "lin" shows Lina Marković and Sofia Lind; Enter selects; platform auto-fills; live preview updates | Team request
11:40–11:51 | AI Compliance Check (/compliance-check): brands post a rulebook PDF; creators submit a YouTube link (title and description fetched via YouTube Data API) or paste a caption/script; Google Gemini compares the content text with the PDF and returns a 0–100 score, rule-by-rule findings (met / not met / cannot verify), fixes and a ready-to-paste disclosure. Server-side `api/compliance-check.ts`, key in `GEMINI_API_KEY` | Claude, Google Gemini API, Web search for current Gemini API docs | Tested locally with a real key and a fictional "Northwind Apparel" rulebook PDF: non-compliant caption → 25/100 with correct findings (missing #ad, missing @tag, "eco-friendly" claim, "free"); YouTube link run → 200 with live metadata | First attempts failed: one model was overloaded (503) and `gemini-2.5-flash` is retired for new keys. Added an ordered model fallback (3.5-flash-lite first) plus one retry. AI cannot watch videos; spoken or on-screen rules are marked "cannot verify". Rulebooks are stored in LocalStorage (demo)
11:56–11:59 | Pushed AI Compliance Check ("Final version" a86de4a); `GEMINI_API_KEY` added in Vercel; production test | Claude (built-in browser), Vercel | First production call: Gemini overloaded (503), and the app showed the "busy, try again" message as designed. Retry: 200 from `gemini-3.5-flash-lite` in about 5.5 s with the same findings pattern as locally (not met: #ad, @tag, eco claim, "free"; met: tracked link; cannot verify: spoken disclosure, platform label) | AI scores vary between runs (25 locally, 0 in production for the same caption): non-deterministic model output, documented as a limitation

## Testing results (actual)

Local (team's Mac, 09:50–11:15): `npm install` ✅ · `npm test` ✅ (unit tests for compliance maths, experience boundaries, demo scenario, URL parsing, disclosure detection, eligibility) · `npm run build` ✅

Production, https://advere.vercel.app (11:16–11:22, built-in browser):

| Test | Result |
|---|---|
| Landing page and navigation; new black/lime design | ✅ |
| Direct load / refresh of nested routes (`/apply`, `/influencers/inf-01`, `/review`, `/dashboard`) | ✅ no 404 |
| Demo profile before review: Lina Marković 50 videos / 48 disclosed / 96% / Experienced | ✅ |
| "Fill demo example" live preview: campaign 40%, 96% → 86.7%, Experienced → Professional | ✅ |
| Submit review → redirect to profile: 60 videos, 52 disclosed, 86.7%, Professional, 6 reviews | ✅ |
| Dashboard updates without refresh: 677 → 687 videos, 40 → 41 reviews, 68.5% → 68.1% | ✅ |
| Duplicate review (same company, influencer and campaign) rejected | ✅ |
| Data persists across page loads (LocalStorage) | ✅ |
| Reset demo data (with confirmation) restores 677 / 40 / 68.5%, persists after reload | ✅ |
| YouTube Data API video lookup (`/api/youtube`) | ✅ live data |
| Invalid video ID | ✅ 400 with message |
| YouTube channel lookup for applications (`/api/youtube-channel`) | ✅ after fix (real → 200, unknown → 404, invalid → 400) |
| Missing API key (tested locally) | ✅ video falls back to oEmbed; channel lookup returns clear 503 |
| Creator application → eligibility check → published "Not yet rated" profile (tested locally) | ✅ |

Not separately tested: both YouTube APIs being down at the same time (the code path shows an error with manual-URL fallback).

## Deployment status
Deployed on Vercel at https://advere.vercel.app from GitHub `urrspy/advere` (`main`). `YOUTUBE_API_KEY` and `GEMINI_API_KEY` are configured as server-side environment variables. Production verified at 11:16–11:22 (core app) and 11:56–11:59 (AI Compliance Check).
