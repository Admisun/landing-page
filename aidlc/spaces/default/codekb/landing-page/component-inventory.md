# Component Inventory

Headings below are the component names recorded in the Scope of Analysis block. Paths are repo-relative.

## UI Components

### RootLayout
`src/app/layout.js`. Server component. Loads Inter (`--font-inter`), global CSS, sets metadata, wraps `Header`, `{children}` and `Footer` in `AuthProvider` inside a flex-column `<body>`, then mounts `<ChatWidget />` (no props) and `<GoogleAnalytics gaId={process.env.NEXT_PUBLIC_GA_ID} />` after the provider. Depends on: Header, Footer, AuthProvider, ChatWidget.

### HomePage
`src/app/page.js`. Server component composing Hero, AdmissionCalculator (`hidePrevious`), AIStrategist, ExploreFuture in `<main>`.

### Hero
`src/components/Hero.js` (client). Headline, three CTAs: `#admission-calculator`, `/dashboard` or `/login` ("Talk to an AI Strategist"), external Calendly. Uses `useAuth`.

### AdmissionCalculator
`src/components/AdmissionCalculator.js` (client, 467 lines) + `AdmissionCalculator.module.css`. `<section id="admission-calculator">`. react-hook-form form; resume upload and AI pre-fill; reads latest submission for signed-in users; saves to Firestore; routes to `/dashboard?id=`. Depends on: firebase config/submissions/storage, AuthContext, formOptions, resumePrefill, UniversityCombobox, CityCombobox, `/api/ai/*`.

### AIStrategist
`src/components/AIStrategist.js` (server-renderable, no hooks). Static feature grid and flow card for the AI pitch.

### ExploreFuture
`src/components/ExploreFuture.js` (client, 137 lines) + `ExploreFuture.module.css`. Section with header, a horizontally scrollable pill tab list (`tabs`: MBA, Engineering, Medical, Study Abroad, Executive Education, Upskilling), and a two-column `contentCard` (image via raw `<img>` from Unsplash + title, description, 3 stat boxes, and an "Explore {tab} Pathways" button with no handler). State: `activeTab`. No `id` on the section. Styles use tokens `--background`, `--surface`, `--surface-hover`, `--border`, `--primary`, `--secondary`, `--text-muted`, `--foreground`, `--shadow-sm/lg`; breakpoint at 768px. Target component of the active intent.

### TrustSection
`src/components/TrustSection.js` + `TrustSection.module.css` (untracked, not mounted). Stats and testimonials.

### ChatWidget
Two files share one import path `@/components/ChatWidget`:
- `src/components/ChatWidget.jsx` (tracked): uncontrolled, internal `open` state, posts `{message}` to the `admisunChat` Cloud Function URL, uses `.floatingButton`, `.chatContainer`, etc. from `ChatWidget.module.css` (fixed bottom-right, z-index 1000/999).
- `src/components/ChatWidget.js` (untracked): controlled (`isOpen`, `onOpen`, `onClose` props), suggestions and typing indicator, posts to `/api/chat`, uses class names (`fab`, `panel`, `msg`, ...) that do not exist in the CSS module.
Webpack resolves `.js` before `.jsx`, so the working tree and a clean clone can behave differently.

### Header
`src/components/Header.js` (client). Sticky 4rem bar (`z-index: 50`), logo, auth-aware nav (Submission, Profile), login/signup or sign-out.

### Footer
`src/components/Footer.js` (client). Links: `/#admission-calculator`, `/dashboard`, `/profile`, `/terms`, `/privacy` (last two have no routes).

### ProtectedRoute
`src/components/ProtectedRoute.js` (client). Redirects to `/login` when unauthenticated; used by the profile page.

### UniversityCombobox
`src/components/UniversityCombobox.js`. Multi-select chip combobox over `getUniversitiesByCountryAndCategory(country, degreeType)` with custom-entry support.

### CityCombobox
`src/components/CityCombobox.js` (324 lines). City search via RapidAPI GeoDB with custom entry; reads `NEXT_PUBLIC_RAPIDAPI_KEY`.

## Pages

### DashboardPage
`src/app/dashboard/page.js` (client, 806 lines). Lists the user's submissions, selected submission details, parsed resume, and AI report; auto-triggers report generation (`/api/ai/report`, then `generateReportHttp`).

### ProfilePage
`src/app/profile/page.js`. Edit display name; reads/updates `users/{uid}`; wrapped in `ProtectedRoute`.

### LoginPage
`src/app/login/page.js`. Email/password and Google sign-in.

### SignupPage
`src/app/signup/page.js`. Registration with email verification.

### ForgotPasswordPage
`src/app/forgot-password/page.js`. Password reset email.

### ReportPage
`src/app/report/page.js`. Redirect shim to `/dashboard?id=`.

## State and Services

### AuthProvider
`src/context/AuthContext.js`. Context with `user, loading, signup, login, loginWithGoogle, logout, resetPassword`; creates `users/{uid}`; renders children only when `loading` is false. Known defect: `signInWithRedirect` is called without being imported.

### Firebase Client Config
`src/lib/firebase/config.js`. Initialises the Firebase app once from `NEXT_PUBLIC_FIREBASE_*` and exports `app, auth, db, storage, analytics`.

### Firebase Submissions Service
`src/lib/firebase/submissions.js`. `saveAdmissionSubmission`, `updateSubmissionResume`, `SUBMISSIONS_COLLECTION`.

### Firebase Storage Service
`src/lib/firebase/storage.js`. `validateResumeFile`, `uploadResume`.

### Firebase Admin Client
`src/lib/firebase/admin.js`. Admin SDK Firestore handle (`adminDb`) using `GOOGLE_SERVICE_ACCOUNT_JSON` or application default credentials; project id hard-coded `admisun`; logs at import time. Server only.

### College Data
`src/lib/collegeData.js`. `COLLEGES` (58 entries across MBA, Engineering, Medical, Study Abroad), `getCollegesByCategory`, `getUniversitiesByCountryAndCategory`, `formatFee`, `formatPackage`.

### Scoring Engine
`src/lib/scoring.js` (untracked, unused). `calculateAdmission(student)` rule-based probability with Safe/Target/Reach buckets.

### Form Options
`src/lib/formOptions.js`. `COUNTRIES`, `DEGREE_OPTIONS`, `DEGREE_TEST_TYPES`, `ENGLISH_PROFICIENCY_TESTS`.

### Resume Prefill
`src/lib/resumePrefill.js`. `buildPrefillFromParsedResume` maps parsed resume JSON to form defaults.

### AI Library
`src/lib/ai/{vertexClient,resumeParser,universityRecommender,openai}.js`. Server-side Gemini/OpenAI helpers (`generateChat`, `parseResumeContent`, `generateUniversityRecommendations`).

### Document AI Parser
`src/lib/documentai/parse.js`. `parseDocumentWithOCR` (Document AI); hard-coded fallback project and processor ids.

### Remote File Fetcher
`src/lib/utils/fetchRemoteFile.js`. `fetchRemoteFileAsBase64` (uses Node `Buffer`; server only).

## API Layer

### Chat API Route
`src/app/api/chat/route.js` (OpenAI, `/api/chat`).

### AI Chat API Route
`src/app/api/ai/chat/route.js` (Vertex, `/api/ai/chat`).

### Parse Resume API Route
`src/app/api/ai/parse-resume/route.js`.

### Parse Resume Preview API Route
`src/app/api/ai/parse-resume-preview/route.js`.

### Report API Route
`src/app/api/ai/report/route.js`.

### Cloud Functions
`functions/index.js` and `functions/emailNotifications.js`: seven exported functions (see api-documentation.md section C), resume OCR/parse pipeline, report generation, chat endpoint, submission email.

## Security Configuration

### Firestore Security Rules
`firestore.rules`: `users`, `admission_submissions`, `parsed_resumes`; default-deny elsewhere.

### Storage Security Rules
`storage.rules`: `resumes/{ownerId}/{submissionId}/{fileName}` only.

## Global Styles

### Global Styles
`src/app/globals.css`: design tokens (light/dark), reset, `.container`, `.section`, `.btn*`, `.gradient-text`. Also `src/app/page.module.css` (unused create-next-app leftover), `src/styles/auth.module.css`, `src/components/spinner.css`.
