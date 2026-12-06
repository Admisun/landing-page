# Technology Stack

Declared ranges come from `package.json`; "installed" values were read from `node_modules/<pkg>/package.json` in the working tree (no install or build was run).

## Languages and Runtime

| Item | Value | Evidence |
|---|---|---|
| Language | JavaScript (ES modules, JSX); no `.ts`/`.tsx` sources | `src/**`; `tsconfig.json` present with `allowJs`, `strict: false`, `noEmit` (type tooling only) |
| Front-end runtime | Browser, React 19.2 | `package.json` |
| CI Node | 22 | `.github/workflows/nextjs.yml` |
| Functions Node | 20 | `functions/package.json` `engines.node` |
| Local Node in this workspace | 26.5.1 (observed, not declared) | `node --version` |

## Front-end Framework (Next.js 16 notes)

| Package | Declared | Installed | Purpose |
|---|---|---|---|
| next | 16.2.9 (pinned) | 16.2.9 | App Router, static export (`output: "export"`) |
| react / react-dom | 19.2.4 (pinned) | 19.2.4 | UI |
| @next/third-parties | ^16.2.9 | n/a | `GoogleAnalytics` component |
| eslint-config-next | 16.2.9 | 16.2.9 | `core-web-vitals` flat config |

Next 16 behaviour confirmed from the bundled docs (`node_modules/next/dist/docs/`), relevant to this repo:
- `next lint` was removed; `package.json` still defines `"lint": "next lint --max-warnings 0"`, so that script no longer works (use `eslint .`). `next build` does not lint.
- Turbopack is the default bundler (webpack resolve order observed in `build/webpack-config.js`: `.js, .mjs, .tsx, .ts, .jsx, .json, .wasm`, which makes `ChatWidget.js` win over `ChatWidget.jsx` under webpack).
- Static export (`static-exports.md`): only `GET` route handlers that do not read the request are allowed; Server Actions, rewrites, cookies, dynamic routes without `generateStaticParams`, ISR and `next/image` optimisation are unsupported. Environment variables prefixed `NEXT_PUBLIC_` are inlined at build time.
- `next-env.d.ts` imports `./.next/dev/types/routes.d.ts` (typed routes artefact of Next 16).
- No `middleware`/`proxy` file, no `pages/` directory, no `app/not-found` or `error` files.

## UI and Styling

| Item | Value |
|---|---|
| Styling | CSS Modules per component plus `src/app/globals.css` tokens; no Tailwind, no CSS-in-JS |
| Fonts | Inter via `next/font/google` (`--font-inter`) |
| Icons | lucide-react (declared ^1.18.0, installed 1.27.0) |
| Forms | react-hook-form (^7.79.0, installed 7.83.0); no schema validation library (REQUIREMENTS.md mentions Zod; not used) |
| Images | raw `<img>` (Unsplash URLs); `images.unoptimized: true` |
| Dark mode | `prefers-color-scheme` media query overriding root tokens; no manual toggle |

### Global design tokens (`src/app/globals.css`)

Light values (dark overrides in parentheses): `--background #f8fafc (#020617)`, `--foreground #111827 (#f8fafc)`, `--surface #fff (#0f172a)`, `--surface-hover #f1f5f9 (#1e293b)`, `--border #e2e8f0 (#1e293b)`, `--card-bg #f9fafb (#1f2937)`, `--text-muted #64748b (#94a3b8)`. Fixed: `--primary #342f9a`, `--primary-hover #4338ca`, `--secondary #0ea5e9`, `--accent #f43f5e`, `--text-inverse #fff`, `--shadow-sm|md|lg|xl`. Utilities: `.container` (1200px max, 1.5rem side padding), `.section` (5rem vertical padding), `.btn`, `.btn-primary`, `.btn-secondary`, `.gradient-text`. Tokens referenced but undefined: `--on-primary`, `--primary-variant`, `--surface-variant`, `--muted` (ChatWidget CSS module).

## Backend and Cloud (Firebase project `admisun`)

| Service | Package / config | Notes |
|---|---|---|
| Firebase client SDK | firebase ^12.16.0 (installed 12.16.0) | Auth, Firestore, Storage, Analytics, Functions imports in `src/lib/firebase/config.js` |
| Firebase Admin | firebase-admin ^12.7.0 (installed 12.7.0) | used by Next route handlers (server only) and `functions/` (^12.0.0) |
| Cloud Functions | firebase-functions ^5.1.1, Node 20 | v1 API mostly, one v2 trigger; `functions/package.json` |
| Firestore / Storage rules | `firestore.rules`, `storage.rules` (rules_version 2) | deployed by `firebase deploy` |
| Analytics | Google Analytics 4 via `@next/third-parties` plus Firebase Analytics init | env `NEXT_PUBLIC_GA_ID` |

## AI and Third-party Services

| Service | Package | Version | Used in |
|---|---|---|---|
| Vertex AI Gemini 2.5 Flash | @google/genai | ^2.15.0 (root), ^2.16.0 (functions) | chat, resume parsing, recommendations |
| OpenAI gpt-4o-mini | openai | ^6.44.0 (root, installed 6.49.0), ^4.28.2 (functions) | `/api/chat`, function fallback parsing |
| Google Document AI | @google-cloud/documentai | ^9.6.2 | resume OCR |
| @google/generative-ai | ^0.24.1 | declared, no import found | unused |
| Resend | resend ^6.18.0 (functions) | | submission notification email |
| RapidAPI GeoDB | HTTP | | city search |
| Calendly | link | | consultant booking |

## Tooling

| Tool | Declared | Installed | Notes |
|---|---|---|---|
| ESLint | ^9 | 9.39.5 | flat config; functions use ESLint ^8 + eslint-config-google |
| TypeScript | ^5.7.3 | 5.9.3 | no TS sources |
| gh-pages | ^6.3.0 | | `npm run deploy` publishes `out/` |
| npm | lockfile `package-lock.json` | | CI uses `npm ci`; `pnpm-workspace.yaml` and `.pnpm-store/` are leftovers |
| Prettier | none | | no `.prettierrc` |
| Test runner | none | | |

## Build and Deploy

| Concern | Detail |
|---|---|
| Scripts | `dev`, `build` (`next build`), `start`, `lint` (broken), `deploy` (`gh-pages -d out --no-history`) |
| CI | GitHub Actions `nextjs.yml`: push to `main` -> npm ci -> write `.env.local` from `secrets.ENV_FILE` -> `next build` -> upload `./out` -> GitHub Pages |
| Hosting | GitHub Pages (static); `configure-pages` with `static_site_generator: next` |
| Firebase deploy | manual: `firebase deploy --only functions`, rules via `firebase deploy --only firestore:rules`; `.firebaserc`: `projects: { medvi: admisun }` (no `default` alias); no emulator configuration |

## Environment Variables (names only)

| Variable | Read in | Scope |
|---|---|---|
| `NEXT_PUBLIC_FIREBASE_API_KEY`, `_AUTH_DOMAIN`, `_PROJECT_ID`, `_STORAGE_BUCKET`, `_MESSAGING_SENDER_ID`, `_APP_ID`, `_MEASUREMENT_ID` | `src/lib/firebase/config.js` | client, inlined at build |
| `NEXT_PUBLIC_GA_ID` | `src/app/layout.js` | client |
| `NEXT_PUBLIC_RAPIDAPI_KEY` | `src/components/CityCombobox.js` | client |
| `OPENAI_API_KEY` | `src/app/api/chat/route.js`, `src/lib/ai/openai.js`, `functions/index.js` | server only |
| `GOOGLE_CLOUD_PROJECT`, `GOOGLE_CLOUD_LOCATION` | `src/lib/ai/*` | server only |
| `GOOGLE_SERVICE_ACCOUNT_JSON` | `src/lib/firebase/admin.js`, `src/lib/documentai/parse.js`, `functions/index.js` | server only |
| `GOOGLE_DOCUMENT_AI_PROCESSOR_ID`, `GOOGLE_DOCUMENT_AI_LOCATION`, `GOOGLE_CLOUD_PROJECT_ID` | `src/lib/documentai/parse.js`, `functions/index.js` | server only, hard-coded fallbacks |
| `RESEND_API_KEY` (secret), `RESEND_FROM_EMAIL` | `functions/` | server only |

Local env files: `.env`, `.env.local` (git-ignored, project root, which Next loads); `src/env.local` (not ignored, not loaded by Next); `functions/.runtimeconfig.json` (tracked). Values were never read into this document.
