# Code Quality Assessment

## Test Coverage

- **Test directories**: none. **Frameworks**: none (neither `package.json` lists jest, vitest, playwright, cypress or testing-library). **Coverage config**: absent. No `*.test.*`, `*.spec.*`, `__tests__` or snapshot files exist in project code.
- Consequence for the active intent: any test strategy for the new MBA pathways panel has to introduce a runner first; org defaults (80 percent line-coverage floor for feature scopes) cannot be met against an empty baseline. A pure-function seam (mapping Firestore documents to view models, filtering/sorting) is the cheapest thing to test; Firestore rules can be tested with `@firebase/rules-unit-testing` only after an emulator config is added to `firebase.json`.

## Linting and Formatting

| Aspect | State |
|---|---|
| ESLint (root) | flat config `eslint.config.mjs`, `eslint-config-next/core-web-vitals`, ignores `.next`, `out`, `build`, `next-env.d.ts` |
| Lint script | `next lint --max-warnings 0` cannot run on Next 16 (command removed); ESLint can be run as `eslint .` |
| Likely lint findings | `@next/next/no-img-element` for each raw `<img>` (ExploreFuture, login, signup), unescaped entities, `react-hooks` rules; 2 existing `eslint-disable` comments |
| ESLint (functions) | `eslint .` with eslint-config-google on ESLint 8; not wired into CI |
| Formatter | none configured (no Prettier); indentation and quoting vary between files (single vs double quotes, 2-space indent, stray mis-indented lines in `layout.js`, `AdmissionCalculator.js` `onSubmit`) |
| Type checking | none effective (`tsconfig.json` with `strict: false`, no TS sources) |

## CI/CD

- `.github/workflows/nextjs.yml`: build and deploy on push to `main`; no lint, type-check or test step; secrets handed to the build through a `.env.local` generated from `secrets.ENV_FILE`.
- Build risk: `output: "export"` with POST route handlers that read the request is documented as unsupported; whether `next build` currently passes is unverified (no build was run in this scan; `.next/` only contains a `dev` folder).
- Firebase rules/functions deploys are manual; nothing validates `firestore.rules` before deploy.

## Documentation

- `README.md`: create-next-app boilerplate. `REQUIREMENTS.md`: detailed product spec, partly stale (Supabase, Next 14, Vercel, Zod, `#calculator` anchor and `/api/chat` flow no longer match). `AGENTS.md` warns that this Next.js has breaking changes.
- Inline docs: JSDoc on `src/lib/firebase/*`; sparse comments in components; no architecture or runbook docs.

## Quick Assessment (good / fair / poor)

| Dimension | Rating | Evidence |
|---|---|---|
| Naming clarity | good | descriptive component, handler and variable names |
| Function / file size | fair | `dashboard/page.js` 806 lines, `functions/index.js` 35 KB, `AdmissionCalculator.js` 467 lines in one component |
| Error handling | fair | try/catch at I/O boundaries with UI fallbacks, but silent `console.error` and an unimported `signInWithRedirect`; `/api/ai/chat` has none |
| Test presence | poor | none |
| Duplication | fair | AI prompt/report logic duplicated in `functions/` and `src/lib/ai`; budget/experience label maps repeated; two chat widgets; two chat prompt definitions |
| Dead code | poor | `scoring.js`, `TrustSection`, `page.module.css`, `@google/generative-ai`, `src/lib/ai/openai.js`, `/api/ai/chat`, `src/env.local` unused |

## Technical Debt Register

| # | Item | Location | Severity |
|---|---|---|---|
| 1 | `ChatWidget.js` / `ChatWidget.jsx` duplicate on one import path; behaviour differs between working tree and clean clone | `src/components/` | high (blocks "open chat from ExploreFuture") |
| 2 | Static export vs Route Handlers contradiction | `next.config.mjs`, `src/app/api/**` | high |
| 3 | Secret-bearing files tracked or unignored: `functions/.runtimeconfig.json` (tracked, key-shaped value), `src/env.local` (untracked, unignored) | repo root | high (values not read or copied) |
| 4 | Unauthenticated, un-rate-limited AI endpoints with open CORS | `functions/index.js`, `src/app/api/**` | medium-high (cost and abuse) |
| 5 | Firestore rules: `admission_submissions` update allowed to anyone for `uid == "anonymous"` docs, and reads of anonymous submissions are public by id | `firestore.rules` | medium (PII exposure if ids leak) |
| 6 | Whole-tree auth gating blocks prerendering of the public landing page | `src/context/AuthContext.js:131` | medium |
| 7 | `npm run lint` broken on Next 16 | `package.json` | medium |
| 8 | No tests, no formatter, CI lacks lint/test gates | repo-wide | medium |
| 9 | `ExploreFuture`: static content, inert CTA button, raw `<img>` remote images with no fallback | `src/components/ExploreFuture.js` | medium (intent area) |
| 10 | Missing `/terms` and `/privacy` routes; undefined CSS tokens in ChatWidget | footer, `ChatWidget.module.css` | low |
| 11 | Hard-coded project ids, processor id and notification recipient | `src/lib/**`, `functions/**` | low-medium |
| 12 | Tracked `functions/node_modules` and `.pnpm-store` | git | low (repo hygiene) |
| 13 | Verbose `console.log` of submission payloads in `submissions.js`; 72 `console.*` calls total | `src/`, `functions/` | low |
| 14 | `firestore.indexes.json` missing though composite queries exist | `firebase.json` | low |
| 15 | No `scroll-margin-top` for in-page anchors under the 4rem sticky header | `globals.css`, `AdmissionCalculator.module.css` | low (affects "scroll to calculator" CTAs) |

## Observations Useful to the Active Intent

- The existing Firestore read pattern (`collection`, `query`, `getDocs` in a `useEffect`, try/catch, console error) is established; follow it with graceful fallback to bundled defaults because rules/network can fail and the page is static.
- `ExploreFuture.module.css` already provides card, stat-box and pill styles built on global tokens; new panel styles should reuse those tokens (dark mode comes for free).
- Public read-only rules do not exist; the deploy path for rules is manual and independent of the Pages deploy, so data/rules readiness is a release-ordering concern.
