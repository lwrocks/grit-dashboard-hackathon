# GRIT Accountability Map: Session Handoff

Saturday, November 28, 2026

## Project snapshot

AI for Good Hackathon build for GRIT, a South African nonprofit fighting gender-based violence. The dashboard maps where state services fail survivors. Teammates own the reporting flow (WhatsApp, USSD, Zuzi). Phase: working demo on synthetic data, all six planned steps done.
Repo: https://github.com/lwrocks/grit-dashboard-hackathon (main, pushed). Run: `npm run demo` (localhost:3000). Script: `DEMO.md`.
Mockup: https://claude.ai/artifact/D2VDx7MM8UQQPSWFEN7tYy

## Stack and conventions

- Node 26.13.0. Next 16.4.6 (App Router), React 19.3.1, TypeScript 7.0.2 (strict), CSS Modules, MapLibre GL 6.20.0, all pinned exactly. No ESLint.
- Tiles: OpenFreeMap Positron (keyless). The map worker is copied to `public/maplibre/` by `predev`/`prebuild`.
- Tokens in `app/globals.css`: Inter, ink #1B1B1A, ground #F4F3EF, panel #FFFFFF, border #E2E0D9, muted #5C5B57, teal #0F5257, ramp #FDD5B8 / #F08A4B / #9A3412, chart "before" #B9B7AF.
- Rules: `lib/schema.ts` is the team contract, never edited without asking. No new dependencies. No em dashes. Touch targets 44px or more. Colour never the only signal. Every count goes through `<Count>` / `safeCount()`. Fixed clock in `lib/demoClock.ts`.

## What was accomplished

- **Seed:** `scripts/seed.ts` (fixed seed 20261128) writes 399 Tier 1 and 389 Tier 2 reports, 14 facilities and interventions to `data/`, with all four stories and 4 urgent cases.
- **Map:** facilities drawn as `<button>` markers, with hover, click, zoom, province focus and the selection kept in the URL.
- **Caseworker:** area buttons, province picker, KPI row, Act now queue, facility panel and a print-ready evidence pack.
- **Analyst:** panel with who reported, failure type by institution, "Did training work?" chart (2-week blocks) and a CSV export.
- **Safety:**
  - `Tier2Only<T>`, proved by `lib/typecheck/tier2-guard.ts`.
  - `scripts/check-boundaries.ts`, run as part of `npm run typecheck`.
  - Quotes hidden at facilities with fewer than 5 reports.
  - Shares hidden when the group or the remainder is under 5.

## Decisions made

- Roles are separate routes, and analyst routes never import `lib/server/tier1.ts`.
- Failure level: Low below 1x the median for the facility type, Medium 1x to 2x, High 2x or more, unrated under 5 reports.
- No facility counts in the UI. Small bars are drawn at one fixed hatched height.
- Act now hides cases at 0 hours left.
- "Pattern spotted" is a labelled rule, not AI.

## Next steps

1. Raise the schema issues with the team: `isUrgent()` ignores report age and still counts "closed_no_contact" as urgent, and `toAnalytics()` copies the Tier 1 report ID into Tier 2.
2. Agree the data handoff with teammates: API or shared JSON.
3. Rehearse with `DEMO.md`, including the offline fallback.
4. Before any real data: add login and role checks (routes are open now) and self-host the map tiles.
5. Polish: Gauteng circles overlap at national zoom, and tooltips clip at the top edge of the map.

## Open questions

- Should Clinic 031's pattern lead with "refused over papers" instead of "refused PEP or ARVs"?
- Is the repo public? The data is synthetic, but confirm before sharing the link.
- Will the team sign off the failure level thresholds?
