# API Documentation

Two API families exist: (A) endpoints the browser actually uses in production (Firebase client SDK data access and public Cloud Function URLs), and (B) Next Route Handlers that need a Node server and are incompatible with `output: "export"`.

## A. Firestore Data Contract (client SDK)

Security rules: `firestore.rules` (default-deny; no wildcard rule). Client handle: `db` from `src/lib/firebase/config.js`.

| Collection | Doc shape (observed) | Client operations | Rules |
|---|---|---|---|
| `users/{uid}` | `email, displayName, photoURL, createdAt` (+ profile fields) | `getDoc`, `setDoc` (AuthContext), `getDoc`/`updateDoc` (profile page) | read/write only when `request.auth.uid == userId` |
| `admission_submissions/{id}` | `testType, testScore, englishTestType, englishTestScore, undergraduate{institution,degree,score,year}, postgraduate{...}|null, budget, workExperience, preferredCities, targetDegree, targetCountry, preferredUniversities[], uid, applicantName, applicantEmail, status, hasResume, resumeId, createdAt` + back-end written `report`, `reportGeneratedAt`, `parseError` | `addDoc` (`saveAdmissionSubmission`), `getDocs` with `where('uid','==')` + `orderBy('createdAt','desc')` (+`limit(1)` in the calculator), `getDoc` | create: must contain `uid,status,createdAt`, `status == 'pending'`, and uid equals caller or `'anonymous'`; read/update: uid is `'anonymous'` or equals caller |
| `parsed_resumes/{id}` | `submissionId, personalInfo, education[], experience[], skills[], projects[], certifications[], achievements[], parsedMetadata, createdAt` | read by dashboard | create: anyone; read: via the owning submission's uid; update/delete: denied |

There is no public-read collection today. Adding one requires a new `match /{collection}/{docId}` block in `firestore.rules` (for a read-only public collection: `allow read: if true; allow write: if false;`), then `firebase deploy --only firestore:rules` (project `admisun`; `.firebaserc` only defines the `medvi` alias, so pass `--project`). `firebase.json` has no `firestore.indexes` entry and no emulator block.

Typical client read pattern (from `AdmissionCalculator.js`): `collection(db, name)` + `query/where/orderBy/limit` + `getDocs`, wrapped in try/catch with `console.error`.

## B. Firebase Storage

Rules: `storage.rules`. Path `resumes/{ownerId}/{submissionId}/{fileName}`; write allowed when size <= 5 MB, content type is PDF/JPEG/PNG/WebP, and ownerId is the caller's uid or `'anonymous'`; read when caller owns it or ownerId is `'anonymous'`. Client helpers: `uploadResume`, `validateResumeFile` (`src/lib/firebase/storage.js`).

## C. Cloud Functions (deployed, project `admisun`, region `us-central1`)

Source `functions/index.js`; all HTTP functions use `cors({ origin: true })` (any origin).

| Export | Type | Trigger / URL | Contract |
|---|---|---|---|
| `admisunChat` | HTTPS | `POST https://us-central1-admisun.cloudfunctions.net/admisunChat` | body `{ message: string }`; 405 for non-POST, 400 if missing; 200 `{ response: string }`; Gemini 2.5 Flash with a plain-text system prompt; no auth, no rate limiting, no history. Called by `ChatWidget.jsx` |
| `generateReportHttp` | HTTPS | `POST .../generateReportHttp` | body `{ submissionId }`; 200 `{ success, report }`, 400 missing id, 404 unknown submission, 500 `{ error }`; called by the dashboard as a fallback |
| `generateReport` | Callable | `httpsCallable('generateReport')` | `{ submissionId }`, uses `context.auth.uid` or `'anonymous'`; called from `api/ai/report` fallback |
| `parseResume` | HTTPS (180 s timeout) | `POST .../parseResume` | body `{ submissionId }`; notes that real parsing is done by `parseResumeOnUpload` |
| `parseResumeOnUpload` | Storage `onFinalize` | default bucket; ignores everything outside `resumes/{uid}/{submissionId}/{file}` | OCR (Document AI) then Gemini/OpenAI parsing, writes `parsed_resumes`, updates the submission |
| `generateReportOnSubmission` | Firestore v1 `onCreate` | `admission_submissions/{id}` | generates a report immediately when `hasResume !== true` |
| `notifyOnSubmission` | Firestore v2 `onDocumentCreated` | `admission_submissions/{id}`, secret `RESEND_API_KEY` | emails a fixed internal recipient through Resend |

Report JSON shape (from `universityRecommender.js` and the function): `overallScore, profileSummary, strengths[], improvements[], recommendedUniversities[{name,country,city,program,category('Dream / Reach'|'Target / Match'|'Safe'),admissionChance,fitReason,keyHighlights[]}], careerOutlook{avgSalary,topRoles[],industryFit}`.

## D. Next Route Handlers (require a Node server; not usable with `output: "export"`)

All are POST, unauthenticated, and read the request body (the static-export docs list this as unsupported).

| Path | File | Request | Response | Notes |
|---|---|---|---|---|
| `/api/chat` | `src/app/api/chat/route.js` | `{ messages: [{role,content}] }` | `{ reply }`; 400 if not array; 500 on error | OpenAI `gpt-4o-mini`, `max_tokens 400`, keeps last 10 messages, embeds a large MBA/Engineering/Medical college fact sheet in the system prompt. Used only by the untracked `ChatWidget.js` |
| `/api/ai/chat` | `src/app/api/ai/chat/route.js` | `{ message }` | `{ response }` | Vertex Gemini via `generateChat`; no error handling; no caller found |
| `/api/ai/parse-resume-preview` | `.../parse-resume-preview/route.js` | `{ downloadUrl }` | `{ success, parsedData }` | stateless, no Firestore writes; used by the calculator for pre-fill |
| `/api/ai/parse-resume` | `.../parse-resume/route.js` | `{ submissionId, downloadUrl }` | `{ success, resumeId, parsedData, report }` | Admin SDK writes `parsed_resumes`, generates report, marks submission `completed` or `failed` |
| `/api/ai/report` | `.../report/route.js` | `{ submissionId, uid? }` | `{ success, data: { report } }` | Admin SDK generate-and-store; falls back to the callable `generateReport` using the browser SDK in server code |

## E. Third-party HTTP calls from the browser

- `GET https://wft-geo-db.p.rapidapi.com/v1/geo/cities` with `NEXT_PUBLIC_RAPIDAPI_KEY` (`CityCombobox.js`).
- Firebase Auth Google popup; Calendly link (plain anchor) in Hero.

## F. In-page navigation contract (relevant to the intent)

- Anchor `#admission-calculator` on the calculator `<section>`; referenced by `Hero.js` (`<a href="#admission-calculator">`) and `Footer.js` (`/#admission-calculator`).
- No other anchors or ids on the home page sections (`ExploreFuture`, `AIStrategist` have none).
- `ChatWidget.jsx` exposes no props, events or context; opening it programmatically is not supported today.

## G. Authentication

Firebase Auth (email/password, Google popup with redirect fallback). No custom claims or roles in the code. API routes and function endpoints do not verify ID tokens.
