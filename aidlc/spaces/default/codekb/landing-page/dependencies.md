# Dependencies

## External Dependencies (root `package.json`)

### Runtime

| Package | Range | Installed | Used by | Notes |
|---|---|---|---|---|
| next | 16.2.9 | 16.2.9 | whole app | major version differs from the Next 14 in `REQUIREMENTS.md`; bundled docs in `node_modules/next/dist/docs/` |
| react, react-dom | 19.2.4 | 19.2.4 | UI | |
| firebase | ^12.16.0 | 12.16.0 | `src/lib/firebase/config.js`, AuthContext, calculator, dashboard, profile | client Auth/Firestore/Storage/Analytics/Functions |
| firebase-admin | ^12.7.0 | 12.7.0 | `src/lib/firebase/admin.js`, API routes | server only |
| react-hook-form | ^7.79.0 | 7.83.0 | AdmissionCalculator | |
| lucide-react | ^1.18.0 | 1.27.0 | most components | |
| @next/third-parties | ^16.2.9 | n/a | `layout.js` GoogleAnalytics | |
| openai | ^6.44.0 | 6.49.0 | `/api/chat`, `src/lib/ai/openai.js` | |
| @google/genai | ^2.15.0 | 2.15.0 | `src/lib/ai/*` | |
| @google/generative-ai | ^0.24.1 | | none found | candidate for removal |
| @google-cloud/documentai | ^9.6.2 | | `src/lib/documentai/parse.js` | file has no importer in `src/` |

### Development

`@types/node ^20.17.0`, `@types/react ^19.2.17`, `@types/react-dom ^19.2.3`, `eslint ^9`, `eslint-config-next 16.2.9`, `gh-pages ^6.3.0`, `typescript ^5.7.3`.

### Functions package (`functions/package.json`)

`firebase-functions ^5.1.1`, `firebase-admin ^12.0.0`, `@google/genai ^2.16.0`, `@google-cloud/documentai ^9.6.2`, `openai ^4.28.2` (older major than the root's 6.x), `resend ^6.18.0`, `cors ^2.8.6`, `dotenv ^16.6.1`; dev: `eslint ^8.15.0`, `eslint-config-google ^0.14.0`.

## Runtime Service Dependencies

| Service | Called from | Failure behaviour |
|---|---|---|
| Firebase Auth | AuthContext | page content stays hidden while auth is loading; errors logged |
| Firestore | calculator, dashboard, profile, AuthContext | try/catch with console warnings; calculator pre-fill failure is silent |
| Firebase Storage | calculator via `uploadResume` | error shown through `resumeParseStatus = 'error'` |
| Cloud Functions `admisunChat`, `generateReportHttp` | ChatWidget.jsx, dashboard | chat shows an apology bubble; dashboard shows an error message |
| Vertex AI, OpenAI, Document AI, Resend | Cloud Functions / route handlers | logged server side |
| RapidAPI GeoDB | CityCombobox | falls back to custom entry |
| Unsplash images | ExploreFuture (raw `<img>` URLs) | broken image, no fallback |
| Google Fonts (`next/font/google`) | layout | fetched at build time |
| gstatic Google logo | login/signup pages | |

## Internal Dependencies

See code-structure.md ("Dependency Highlights") for the import graph. Notable couplings:

- `layout.js` -> `ChatWidget` (single import path, two candidate files).
- Hero and Footer -> the DOM id `admission-calculator` in `AdmissionCalculator.js` (string coupling).
- `UniversityCombobox` -> `collegeData.js` (`COLLEGES`, shared with unused `scoring.js`).
- `AuthContext`, calculator, dashboard, profile -> `src/lib/firebase/config.js` (module-level side effects: initialises Auth, Firestore, Storage and Analytics at import time).
- `api/ai/report/route.js` -> browser `firebase/functions` SDK from a server route (cross-environment coupling).
- Combobox components -> `AdmissionCalculator.module.css` (CSS shared across components).
- Client and functions each duplicate AI prompt/schema logic (`universityRecommender.js` vs `functions/index.js` `generateFeasibilityReport`).

## Circular Dependencies

None found.

## Version / Supply-chain Observations

- `functions/node_modules/` (9,640 files) and `.pnpm-store/v11/index.db` are tracked in git; both should normally be ignored.
- Two package managers' artefacts coexist (`package-lock.json` used by CI; `pnpm-workspace.yaml` with placeholder `allowBuilds` values).
- Root and functions pin different majors of `openai` (6 vs 4) and slightly different `@google/genai` minors.
- No dependency audit configuration (no Dependabot/renovate file).
