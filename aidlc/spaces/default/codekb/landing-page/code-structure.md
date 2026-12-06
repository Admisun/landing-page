# Code Structure

Scope: the project's own code. Excluded: AI-DLC install (`.claude/`, `aidlc/`, `.mcp.json`, `aidlc.settings.json`), `node_modules/`, `functions/node_modules/`, `.next/`, `dump/`, `.pnpm-store/`.

## Repository Layout

```
landing-page/
  package.json, package-lock.json      root Next.js app (npm); pnpm-workspace.yaml is a stub
  next.config.mjs                      output: "export", images.unoptimized
  eslint.config.mjs                    ESLint 9 flat config (next/core-web-vitals)
  jsconfig.json, tsconfig.json         both define alias "@/*" -> "./src/*"; no TS sources
  firebase.json, .firebaserc           rules + functions wiring; alias medvi -> admisun
  firestore.rules, storage.rules       security rules (manual deploy)
  .github/workflows/nextjs.yml         build + GitHub Pages deploy
  REQUIREMENTS.md, README.md, AGENTS.md, CLAUDE.md
  public/                              five create-next-app default SVGs
  functions/                           Firebase Cloud Functions (Node 20, CommonJS)
    index.js (35 KB), emailNotifications.js, package.json, .runtimeconfig.json
  src/
    app/                               App Router
      layout.js, page.js, globals.css, page.module.css, favicon.ico
      login/ signup/ forgot-password/ profile/ dashboard/ report/   route pages (+ CSS modules)
      api/chat/route.js
      api/ai/{chat,parse-resume,parse-resume-preview,report}/route.js
    components/                        UI components + CSS modules, spinner.css
    context/AuthContext.js
    lib/
      firebase/{config,admin,storage,submissions}.js
      ai/{openai,resumeParser,universityRecommender,vertexClient}.js
      documentai/parse.js
      utils/fetchRemoteFile.js
      collegeData.js, formOptions.js, resumePrefill.js, scoring.js
    styles/auth.module.css
    env.local                          stray env file (not loaded by Next)
```

## Module Organisation and Conventions

- **Language**: plain JavaScript/JSX in ES modules; no TypeScript source despite `tsconfig.json`. Functions package is CommonJS.
- **Routing**: App Router; every route is a `page.js`. Pages and most components start with `"use client"`. Server Components exist only as `layout.js`, `page.js` (Home) and `AIStrategist.js`/`TrustSection.js` (no hooks).
- **Imports**: alias `@/` for `src/`; relative imports inside `components/` and `lib/`.
- **Styling**: one CSS Module per component (`Name.module.css`) next to it; global tokens and utility classes (`.container`, `.section`, `.btn`, `.btn-primary`, `.btn-secondary`, `.gradient-text`) in `src/app/globals.css`; auth pages share `src/styles/auth.module.css`. Camel-case class names.
- **Naming**: PascalCase components/files, camelCase functions, lib files camelCase.
- **Data access**: client components call Firestore/Storage directly; thin helpers in `src/lib/firebase/` (`saveAdmissionSubmission`, `uploadResume`, `validateResumeFile`); AI helpers in `src/lib/ai/`.
- **Icons**: `lucide-react` named imports.

## File Classification

| Category | Files |
|---|---|
| Controller/Handler (pages and route handlers) | `src/app/page.js`, `src/app/{dashboard,login,signup,forgot-password,profile,report}/page.js`, `src/app/api/**/route.js`, `functions/index.js` exports |
| UI component | `src/components/{Hero,AdmissionCalculator,AIStrategist,ExploreFuture,TrustSection,Header,Footer,ChatWidget(.jsx/.js),UniversityCombobox,CityCombobox,ProtectedRoute}.js` |
| Configuration | `layout.js` (providers, fonts, analytics), `src/lib/firebase/config.js`, `next.config.mjs`, `eslint.config.mjs`, `firebase.json`, `.firebaserc`, `jsconfig.json`, `tsconfig.json` |
| Service/UseCase | `src/lib/ai/*`, `src/lib/documentai/parse.js`, `src/lib/firebase/{submissions,storage}.js`, `src/lib/scoring.js`, `functions/emailNotifications.js`, report/parse helpers in `functions/index.js` |
| Repository/DAO | `src/lib/firebase/admin.js` (Admin SDK handle) and direct `firebase/firestore` calls inside components |
| Model/Entity (static data) | `src/lib/collegeData.js` (`COLLEGES`), `src/lib/formOptions.js`, `ExploreFuture.contentData`, `ChatWidget.js` SUGGESTIONS |
| Utility/Helper | `src/lib/resumePrefill.js`, `src/lib/utils/fetchRemoteFile.js` |
| Middleware | none (`AuthContext` plus `ProtectedRoute` act as client-side guards; no `middleware`/`proxy` file) |
| Test | none |
| Migration | none |
| Static/Asset | `src/app/globals.css`, `*.module.css`, `spinner.css`, `public/*.svg`, `favicon.ico`, Unsplash image URLs in `ExploreFuture.js` |
| Rules (security config) | `firestore.rules`, `storage.rules` |

## Routes

| Route | File | Notes |
|---|---|---|
| `/` | `src/app/page.js` | Hero, AdmissionCalculator (`hidePrevious`), AIStrategist, ExploreFuture inside `<main>` |
| `/login`, `/signup`, `/forgot-password` | `src/app/*/page.js` | email/password and Google |
| `/profile` | `src/app/profile/page.js` | wrapped in `ProtectedRoute` |
| `/dashboard` | `src/app/dashboard/page.js` | `?id=` query selects a submission; `useSearchParams` under `Suspense` (806 lines) |
| `/report` | `src/app/report/page.js` | redirects to `/dashboard?id=` |
| `/terms`, `/privacy` | missing | linked from the footer |

## Home Page Composition (relevant to the intent)

`src/app/page.js` renders, in order inside `<main>`: `<Hero />`, `<AdmissionCalculator hidePrevious={true} />`, `<AIStrategist />`, `<ExploreFuture />`. ExploreFuture is last, immediately before the footer. `TrustSection` is not mounted (REQUIREMENTS.md wants it between Hero and Calculator).

## Notable Code Patterns

- Form state with `react-hook-form` (`register`, `Controller`, `watch`) in the calculator.
- Fire-and-forget AI calls with try/catch and `console.error`; UI fallbacks on failure.
- Defensive Firestore reads (`try/catch` returning null) in `AuthContext`.
- Hard-coded content objects inside components (`tabs`, `contentData`).
- Combobox components share `AdmissionCalculator.module.css`.
- Duplicate-named component files (`ChatWidget.js` and `ChatWidget.jsx`).

## Dependency Highlights (internal import graph)

```
layout.js -> Header, Footer, AuthContext, ChatWidget(.js|.jsx), next/font, @next/third-parties
page.js -> Hero, AdmissionCalculator, AIStrategist, ExploreFuture
AdmissionCalculator -> firebase/submissions, firebase/storage, firebase/config, AuthContext,
                        formOptions, resumePrefill, UniversityCombobox, CityCombobox
UniversityCombobox -> collegeData
dashboard/page -> firebase/config, AuthContext
AuthContext -> firebase/config
api/ai/parse-resume -> firebase/admin, ai/resumeParser, ai/universityRecommender, utils/fetchRemoteFile
api/ai/report -> firebase/admin, ai/universityRecommender, firebase/config (browser SDK in a server route)
api/ai/chat -> ai/vertexClient;   api/chat -> openai (direct)
scoring -> collegeData (scoring has no importer)
```

No circular imports were found.
