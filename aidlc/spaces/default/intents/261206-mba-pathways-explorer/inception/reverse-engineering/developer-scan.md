## Developer Code Scan Results

Repo: `landing-page` (unrecorded project-root repo). Snapshot head commit: `55a39e0fc7fcbef6cb65a49cc295dd92928984cc`. Breadth: full scan (`./`). Depth: Standard. Scan was read-only (no build, test or program was run).

### Scan Coverage
- **Analyzed deeply**:
  - `./` (the whole project's own code; everything below was read)
  - `src/app/` (layout.js, page.js, globals.css, page.module.css, all route pages, all four API route handlers under `src/app/api/`)
  - `src/components/` (every component, including the untracked `ChatWidget.js` and `TrustSection.js`, and all CSS modules that matter to the feature: `ExploreFuture.module.css`, `ChatWidget.module.css`, `Header.module.css`)
  - `src/context/AuthContext.js`
  - `src/lib/` (firebase, ai, documentai, utils, collegeData.js, scoring.js, formOptions.js, resumePrefill.js)
  - `functions/index.js`, `functions/emailNotifications.js`, `functions/package.json`
  - `firebase.json`, `.firebaserc`, `firestore.rules`, `storage.rules`
  - `package.json`, `next.config.mjs`, `eslint.config.mjs`, `jsconfig.json`, `tsconfig.json`, `next-env.d.ts`, `pnpm-workspace.yaml`
  - `.github/workflows/nextjs.yml`, `.gitignore`, `README.md`, `REQUIREMENTS.md`, `AGENTS.md`, `CLAUDE.md` (project-owned parts)
  - `node_modules/next/dist/docs/` (only the static-export, Turbopack and version-16 upgrade pages, to check the Next 16 breaking changes AGENTS.md warns about)
- **Skimmed only**:
  - `src/app/dashboard/page.js` (806 lines; header, data fetching and report-generation flow read, the JSX body skimmed)
  - `src/app/login/`, `src/app/signup/`, `src/app/forgot-password/`, `src/app/profile/` (directory level plus imports and key calls)
  - `src/components/AdmissionCalculator.module.css`, `Hero.module.css`, `Footer.module.css`, `AIStrategist.module.css`, `TrustSection.module.css`, `dashboard.module.css`, `profile.module.css`, `report.module.css`, `src/styles/auth.module.css`, `spinner.css` (styling only)
  - `src/lib/collegeData.js` (head and tail read; 58 college entries in the middle sampled)
  - `functions/index.js` lines 52-750 (resume parsing and report generation helpers; function names and exports inventoried, bodies not read line by line)
  - `public/` (five default create-next-app SVGs)
- **Left out**: `node_modules/` and `functions/node_modules/` (dependency folders; note `functions/node_modules` is tracked in git, 9,640 files), `.next/` (build/dev cache), `out/` (not present), `dump/` (excluded by the brief), `.pnpm-store/` (package-manager store, one tracked file), `.git/`, `.claude/`, `aidlc/`, `.mcp.json`, `aidlc.settings.json` (AI-DLC's own install), `landingpage.pdf` (binary, not source), `.env` and `.env.local` (secrets; only variable names were listed, never values)

### Packages Found
- `education-platform` (root) — Next.js app — JavaScript (JSX, no TypeScript sources) — landing page, admission calculator, auth, dashboard, AI API routes; configured for static export
- `functions` — Firebase Cloud Functions (Node 20, CommonJS) — JavaScript — Firestore/Storage triggers, report generation, resume parsing, public AI chat endpoint, submission email notification
- No workspace linkage: `pnpm-workspace.yaml` contains only an `allowBuilds` stub (placeholder values "set this to true or false"), not a `packages:` list; the two packages are installed independently

### Build System
- **Type**: npm scripts around `next` 16.2.9 (Turbopack is the Next 16 default bundler); lockfile is `package-lock.json` (npm); a stray `pnpm-workspace.yaml` and `.pnpm-store/` suggest pnpm was also tried
- **Config Files**: `package.json`, `next.config.mjs` (`output: "export"`, `images.unoptimized: true`), `eslint.config.mjs`, `jsconfig.json` and `tsconfig.json` (both define alias `@/*` -> `./src/*`), `firebase.json`, `.firebaserc`, `.github/workflows/nextjs.yml`, `functions/package.json`
- **Build Dependencies**: root app and `functions/` are independent; the root app calls the deployed functions only over HTTPS (`admisunChat`, `generateReportHttp`) and via the client SDK; no shared code

### APIs Discovered
- Next.js Route Handlers (POST, in the app, NOT usable under `output: "export"`) — `src/app/api/` — 5 endpoints: `/api/chat` (OpenAI gpt-4o-mini), `/api/ai/chat` (Vertex Gemini), `/api/ai/parse-resume`, `/api/ai/parse-resume-preview`, `/api/ai/report`
- Firebase Cloud Functions (deployed, `us-central1`, project `admisun`) — `functions/index.js` — 7 exports: `parseResumeOnUpload` (Storage finalize trigger), `generateReportOnSubmission` (Firestore onCreate), `notifyOnSubmission` (v2 Firestore onDocumentCreated, Resend), `generateReport` (callable), `generateReportHttp` (HTTP, CORS open), `admisunChat` (HTTP, CORS open), `parseResume` (HTTP, CORS open)
- Firestore client reads/writes from the browser — collections `users`, `admission_submissions`, `parsed_resumes` (see `firestore.rules`)
- Firebase Storage client uploads — path `resumes/{ownerId}/{submissionId}/{fileName}`
- No GraphQL, gRPC or OpenAPI definitions

### Frameworks & Libraries
- next — 16.2.9 — App Router framework (static export configured)
- react / react-dom — 19.2.4 — UI
- firebase — ^12.16.0 — client SDK (auth, firestore, storage, analytics, functions)
- firebase-admin — ^12.7.0 — used server-side in API routes (never reachable under static export)
- react-hook-form — ^7.79.0 — admission calculator form
- lucide-react — ^1.18.0 — icons
- @next/third-parties — ^16.2.9 — Google Analytics component in layout
- @google/genai ^2.15.0, @google/generative-ai ^0.24.1, openai ^6.44.0, @google-cloud/documentai ^9.6.2 — AI/OCR (server side)
- gh-pages ^6.3.0 — alternative deploy (`npm run deploy`)
- eslint ^9 + eslint-config-next 16.2.9; typescript ^5.7.3 (type tooling only, no .ts/.tsx source)
- functions: firebase-functions ^5.1.1, firebase-admin ^12, openai ^4.28.2, resend ^6.18.0, cors, dotenv, eslint ^8 + eslint-config-google

### Test Coverage
- **Test Directories**: none
- **Test Frameworks**: none declared (no jest/vitest/playwright/cypress in either package.json; no `*.test.*` or `*.spec.*` files outside dependencies)
- **Coverage Config**: absent

### Code Quality Indicators
- **Linting**: ESLint 9 flat config `eslint.config.mjs` using `eslint-config-next/core-web-vitals`; the `lint` script is `next lint --max-warnings 0`, but `next lint` was REMOVED in Next 16 (`node_modules/next/dist/docs/01-app/02-guides/upgrading/version-16.md`, "`next lint` Command"), so `npm run lint` is broken as written (run `eslint .` directly instead). `functions/` has its own `eslint .` script with eslint-config-google (v8 rules). No Prettier config present.
- **CI/CD**: `.github/workflows/nextjs.yml` — on push to `main`: npm ci, writes `.env.local` from `secrets.ENV_FILE`, `next build`, uploads `./out`, deploys to GitHub Pages (Node 22). No lint or test step. Firebase deploys (rules, functions) are manual (`firebase deploy`).
- **Documentation**: `README.md` is the untouched create-next-app boilerplate; `REQUIREMENTS.md` is a product spec that is out of date against the code (it names Supabase, Next 14, Vercel; the code uses Firebase, Next 16, GitHub Pages). Components have little inline documentation; lib helpers in `src/lib/firebase/` have JSDoc.

### Technical Debt Signals
- Two files compete for the same import: `src/components/ChatWidget.jsx` (git-tracked, self-contained, posts to the `admisunChat` Cloud Function) and `src/components/ChatWidget.js` (untracked working-tree file, controlled via `isOpen/onOpen/onClose` props, posts to `/api/chat`, and references CSS classes `fab`, `panel`, `msg`... that do not exist in `ChatWidget.module.css`). `src/app/layout.js:7` imports `@/components/ChatWidget`. Webpack's resolve order is `.js` before `.jsx` (`node_modules/next/dist/build/webpack-config.js:575-583`), so a local working tree with both files likely resolves to the untracked `.js`, while a clean clone/CI only has `.jsx`. `layout.js:35` mounts `<ChatWidget />` with no props, so the `.js` variant would show a button whose `onOpen` is undefined.
- `output: "export"` plus four POST Route Handlers that read the request: Next's static-export docs list "Route Handlers that rely on Request" as unsupported (`static-exports.md` "Unsupported Features"), so `next build` in CI is expected to fail or the endpoints will be absent on GitHub Pages. Not verified (no build run; `.next/` holds only a `dev` folder).
- `AuthProvider` renders `{!loading && children}` (`src/context/AuthContext.js:131`), so the whole page tree (Header, Home content, Footer) is absent from the prerendered HTML and appears only after the Firebase auth listener resolves; any Firestore data fetched for the home page happens after that.
- `src/context/AuthContext.js:104` calls `signInWithRedirect` but never imports it (runtime ReferenceError on the popup-blocked fallback path).
- `ExploreFuture.js:128` "Explore {tab} Pathways" button has no `onClick`; all tab content (`contentData`) is hard-coded in the component; images are raw `<img>` tags from Unsplash (violates `@next/next/no-img-element`, would trip `--max-warnings 0`).
- CSS tokens used but never defined in `globals.css`: `--on-primary`, `--primary-variant`, `--surface-variant`, `--muted` (all in `ChatWidget.module.css`).
- Secrets hygiene: `functions/.runtimeconfig.json` is git-tracked (despite being listed in `.gitignore`) and contains an OpenAI key-shaped value; `src/env.local` (untracked, NOT matched by the `.env.local` ignore pattern) holds real-looking env values; `functions/node_modules/` (9,640 files) and `.pnpm-store/v11/index.db` are tracked. Values were deliberately not read or reproduced here.
- Hard-coded environment identifiers: Firebase project `admisun` (`admin.js`, Cloud Function URLs), GCP project `admisun-503110` and Document AI processor id as fallbacks (`lib/documentai/parse.js`, `universityRecommender.js`, `functions/index.js`), notification recipient email in `functions/emailNotifications.js`. `.firebaserc` defines only the alias `medvi` -> `admisun` (no `default`).
- Dead / unreferenced code: `src/lib/scoring.js` (untracked, imported nowhere), `src/components/TrustSection.js` (untracked, not mounted in `page.js`), `src/app/api/ai/chat/route.js`, `src/lib/ai/openai.js`; `src/app/api/ai/report/route.js` imports the browser `firebase/functions` SDK inside a server route as its fallback.
- `src/lib/firebase/admin.js` and `submissions.js` contain `console.log` diagnostics (72 `console.*` calls across `src/` and `functions/index.js`); 2 `eslint-disable` comments (both `react-hooks/exhaustive-deps` in `AdmissionCalculator.js`).
- `NEXT_PUBLIC_RAPIDAPI_KEY` is read in `CityCombobox.js` but is not in either local env file's name list (feature degrades silently).
- `functions/index.js` is a 35 KB single file mixing OCR, OpenAI, Gemini, mock-resume generation, triggers and HTTP endpoints.
- No `firestore.indexes.json`, although queries combine `where('uid','==')` with `orderBy('createdAt')`.

## Handoff Summary
- **Intent-relevant finding**:
  - **ExploreFuture.js** (`src/components/ExploreFuture.js`, 137 lines) is a `"use client"` component. It holds `activeTab` in `useState` (line 80), and the six tabs and their content come from a hard-coded `tabs` array and `contentData` object (lines 7-77). The MBA tab is `tabs[0]`. The only action control is a button at line 128, "Explore {activeTab} Pathways", which has no handler and is the natural trigger for an MBA pathways panel. The section has no `id` (line 84: `<section className={`section ${styles.exploreSection}`}>`). It is the last child of `<main>` in `src/app/page.js:12`, after Hero, AdmissionCalculator and AIStrategist. Styling is a CSS module (`ExploreFuture.module.css`) using only global tokens (`--surface`, `--border`, `--primary`, `--text-muted`, `--surface-hover`, `--shadow-lg`, `--foreground`, `--background`), and breakpoint 768px switches `.contentCard` to a row.
  - **Firebase client init**: `src/lib/firebase/config.js` builds the config from `NEXT_PUBLIC_FIREBASE_*` env vars (7 keys), guards against double init with `getApps()`, and exports `app, auth, db, storage, analytics`. `db = getFirestore(app)` is the only Firestore handle; client components already read Firestore with `collection/query/where/orderBy/limit/getDocs` (`AdmissionCalculator.js:58-64`, `dashboard/page.js`). Importing `config.js` has side effects (it initialises Auth and Storage too) and only ever runs in client components in this app.
  - **Firestore rules** (`firestore.rules`): default-deny; explicit matches only for `users/{userId}` (owner read/write), `admission_submissions/{id}` (create with validation, read/update when uid is `anonymous` or the caller), `parsed_resumes/{id}`. A new public read-only collection needs a new `match` block with `allow read: if true; allow write: if false;` (there is no wildcard rule today). `firebase.json` wires `firestore.rules` and `storage.rules` only (no indexes file, no hosting block). Rules are deployed manually; `.firebaserc` alias is `medvi` -> project `admisun`.
  - **ChatWidget mount**: `src/app/layout.js:35` renders `<ChatWidget />` as a sibling AFTER `AuthProvider` inside `<body>` (not inside the provider). The tracked `ChatWidget.jsx` keeps its own `open` state (`useState(false)`) with no props, no context and no event listener, so nothing outside it can open it today. Opening it from ExploreFuture needs a new mechanism (for example a small React context provider placed in `layout.js` around both, a `CustomEvent` on `window`, or lifting state), and the `.js`/`.jsx` duplicate must be resolved first. The untracked `.js` variant already accepts `isOpen/onOpen/onClose` props but is not wired.
  - **AdmissionCalculator anchor**: `<section id="admission-calculator">` at `AdmissionCalculator.js:222`; Hero (`Hero.js:30`) and Footer (`Footer.js:23`, `/#admission-calculator`) already link to it. There is no `scroll-margin-top` anywhere, and the header is `position: sticky; top: 0; height: 4rem; z-index: 50`, so an anchor jump lands the section top under the header. Same-page links can use a plain `<a href="#admission-calculator">`.
  - **Global CSS tokens** (`src/app/globals.css`): light and dark (`prefers-color-scheme`) values for `--background`, `--foreground`, `--surface`, `--surface-hover`, `--border`, `--card-bg`, `--text-muted`; fixed `--primary #342f9a`, `--primary-hover`, `--secondary #0ea5e9`, `--accent #f43f5e`, `--text-inverse`, `--shadow-sm/md/lg/xl`. Utility classes: `.container` (max 1200px), `.section` (5rem 0), `.btn`, `.btn-primary`, `.btn-secondary`, `.gradient-text`. Font is Inter via `next/font` (`--font-inter`). Global reset sets `* { padding:0; margin:0; box-sizing:border-box }`.
  - **Static export constraint**: `next.config.mjs` sets `output: "export"` and `images.unoptimized: true`. The feature must therefore read Firestore from the browser (client component, `useEffect`/`getDocs`); no server component, route handler, server action, ISR or `revalidate` can serve it. `next/image` optimisation is off. NEXT_PUBLIC variables are inlined at build time from `.env.local`, which CI writes from `secrets.ENV_FILE`.
  - **Env vars**: `NEXT_PUBLIC_FIREBASE_*` and `NEXT_PUBLIC_GA_ID` are read in `config.js` and `layout.js`; `NEXT_PUBLIC_RAPIDAPI_KEY` in `CityCombobox.js`; server-only `OPENAI_API_KEY`, `GOOGLE_CLOUD_PROJECT`, `GOOGLE_CLOUD_LOCATION`, `GOOGLE_SERVICE_ACCOUNT_JSON`, `GOOGLE_DOCUMENT_AI_*` in `src/lib/ai/*`, `src/lib/firebase/admin.js` and `functions/`. Local files: `.env`, `.env.local` (ignored), and an untracked, unignored `src/env.local`. Next only loads `.env*` from the project root, so `src/env.local` has no effect.
  - **Existing tests/lint**: no test framework, no tests, no coverage config. ESLint 9 flat config with `next/core-web-vitals`; `npm run lint` is broken on Next 16 (`next lint` removed). Existing data seed or admin scripts: none. `src/lib/collegeData.js` holds 58 hard-coded `COLLEGES` (MBA, Engineering, Medical, Study Abroad entries with fees, packages, ranking, tags) and is the nearest existing source of MBA pathway-like data.
- **Risks / follow-up**:
  - The `ChatWidget.js` / `ChatWidget.jsx` duplicate makes the working tree differ from committed code and from CI; decide which is canonical before wiring "open chat" from ExploreFuture.
  - `output: "export"` is incompatible with the existing POST route handlers (expected build failure per Next docs; unverified because no build was run). Any new feature must not add server-side code.
  - `AuthProvider` gating means ExploreFuture content (and any fetched data) never appears in prerendered HTML; Firestore fetch latency starts only after auth resolves.
  - Public read-only rules must be added in `firestore.rules` and deployed separately from the site (`firebase deploy --only firestore:rules`, project `admisun` via the `medvi` alias); no emulator config exists in `firebase.json`.
  - Secrets present in tracked or unignored files (`functions/.runtimeconfig.json`, `src/env.local`) should not be touched or copied into artifacts.
  - Tests: none exist, so the project's testing posture for this change will need a framework decision.
  - The next Next.js 16 changes noticed: `next lint` removed; Turbopack default; `next-env.d.ts` imports `./.next/dev/types/routes.d.ts`. No `middleware`/`proxy` file, no `pages/` dir.
