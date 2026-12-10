# ADVERE — Build log

Challenge M1 · Hackathon 10 December 2026 · Times are Europe/Vilnius (EET).
Only real events are recorded here.

## AI tools used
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
10:35–10:44 | YouTube Data API v3 key created (restricted to YouTube Data API v3) and added to Vercel env vars | Google Cloud, Vercel | In progress — confirm after production test | Key never committed or shared in chat
10:44–10:50 | Redesign: black + lime visual identity, landing copy shortened about 50%, dark hero and "Why ADVERE" section reduced to four short benefits, subtle fade/hover animations | Claude | All pages re-themed through Tailwind tokens; functionality unchanged | Team feedback: landing page had too much text
11:04–11:09 | "Apply as influencer" (/apply): live YouTube channel lookup (channels.list forHandle) and automated eligibility check against published monetisation thresholds (YouTube Partner Program, TikTok Creator Rewards, Instagram Creator Marketplace); approved applicants are added as "Not yet rated" | Claude, Web search for current thresholds | Tested in local browser: TikTok application → "Eligible, pending manual review" → profile published with self-reported badge; channel endpoint without key returns a clear 503 and the video endpoint falls back to oEmbed | TikTok/Instagram have no free public API, so their figures are labelled self-reported. Labelled as an automated rule-based check, not AI. 5 new unit tests pass

## Testing results
_To be filled in with actual results from local and production testing._

## Deployment status
_Not yet deployed._
