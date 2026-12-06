# Architecture

## Architecture Analysis

### System Overview

A statically exported Next.js 16 (App Router, React 19) single-page-style site whose runtime back end is Firebase (project `admisun`): Auth, Firestore, Storage, Analytics, and a set of Cloud Functions (Node 20) that call Vertex AI Gemini, OpenAI, Document AI and Resend. The browser talks to Firebase directly with the client SDK and to two public Cloud Function HTTPS endpoints with `fetch`. The site is built in CI and published to GitHub Pages; Firebase rules and functions are deployed separately by hand.

### Architectural Style

Hybrid: a static front end (`next.config.mjs`: `output: "export"`, `images.unoptimized: true`) plus serverless back end (Firebase triggers and HTTP functions), with direct-from-browser BaaS access protected by security rules.

Evidence and a caveat: the repo also contains five Next Route Handlers under `src/app/api/` (`/api/chat`, `/api/ai/chat`, `/api/ai/parse-resume`, `/api/ai/parse-resume-preview`, `/api/ai/report`). Those need a Node server, and Next's static-export docs list "Route Handlers that rely on Request" as unsupported, so under the configured GitHub Pages deployment they either break the build or are simply absent at runtime. Client code (`AdmissionCalculator.js`, `dashboard/page.js`) calls them first and, for the report, falls back to the Cloud Function URL. Treat the Cloud Functions as the authoritative back end and the route handlers as a dev-only (or abandoned) path.

### Component Relationships

```mermaid
flowchart TB
  subgraph Browser["Browser (static HTML/JS from GitHub Pages)"]
    Layout["RootLayout\n(layout.js)"]
    Auth["AuthProvider\n(gates children until auth resolves)"]
    Hdr["Header / Footer"]
    Home["Home page.js"]
    Hero["Hero"]
    Calc["AdmissionCalculator\n#admission-calculator"]
    AIS["AIStrategist"]
    EF["ExploreFuture\n(hard-coded tabs)"]
    Chat["ChatWidget\n(mounted outside AuthProvider)"]
    Pages["/dashboard /profile /login /signup /forgot-password /report"]
    FBc["lib/firebase/config.js\napp, auth, db, storage, analytics"]
  end

  subgraph Firebase["Firebase project admisun"]
    FAuth["Auth"]
    FS[("Firestore\nusers, admission_submissions,\nparsed_resumes")]
    FStore[("Storage\nresumes/ownerId/submissionId/file")]
    Fn["Cloud Functions (us-central1)"]
  end

  subgraph AI["External services"]
    Vertex["Vertex AI Gemini 2.5 Flash"]
    OAI["OpenAI gpt-4o-mini"]
    DocAI["Document AI OCR"]
    Resend["Resend email"]
    Geo["RapidAPI GeoDB"]
  end

  Layout --> Auth --> Hdr
  Auth --> Home
  Home --> Hero & Calc & AIS & EF
  Layout --> Chat
  Auth --> Pages
  Calc --> FBc
  Pages --> FBc
  Auth --> FBc
  FBc --> FAuth & FS & FStore
  Chat -- "POST fetch admisunChat" --> Fn
  Calc -- "POST /api/ai/* (static export: unavailable)" --> Fn
  Pages -- "POST generateReportHttp" --> Fn
  FS -- "onCreate trigger" --> Fn
  FStore -- "onFinalize trigger" --> Fn
  Fn --> Vertex & OAI & DocAI & Resend
  Fn --> FS
  Calc --> Geo
```

Text fallback: `RootLayout` wraps `Header`, page content and `Footer` in `AuthProvider`, and mounts `ChatWidget` and Google Analytics as siblings after the provider. Home composes Hero, AdmissionCalculator, AIStrategist and ExploreFuture. Client components use `lib/firebase/config.js` for Auth, Firestore and Storage. Cloud Functions are triggered by Firestore/Storage writes and by HTTPS calls from the chat widget and dashboard, and call Vertex AI, OpenAI, Document AI and Resend.

### Data Flow

1. **Auth**: `AuthProvider` subscribes to `onAuthStateChanged`; on login it creates `users/{uid}` if missing. Children render only after the first auth callback (`{!loading && children}`).
2. **Submission**: Calculator uploads the resume to Storage (`resumes/{uid|anonymous}/{draftId}/{file}`), optionally calls the preview parser to pre-fill, then `addDoc` into `admission_submissions` with `status: "pending"`.
3. **Back end reaction**: the Firestore `onCreate` trigger (`generateReportOnSubmission`) generates a report immediately when no resume exists; `parseResumeOnUpload` (Storage trigger) handles resumes; `notifyOnSubmission` emails staff.
4. **Report display**: `/dashboard?id=` reads `admission_submissions` (and `parsed_resumes`) with the client SDK, and if no `report` field exists it asks `/api/ai/report` then `generateReportHttp` to produce one.
5. **Chat**: `ChatWidget.jsx` posts `{message}` to the public `admisunChat` function; no history, no auth.
6. **Marketing content**: all landing-page copy, tab content and college data are compiled into the JS bundle (`ExploreFuture.contentData`, `collegeData.js`); there is currently NO Firestore read on the landing page itself apart from the signed-in pre-fill query in the calculator.

### Key Design Decisions

- **Static export on GitHub Pages**: cheap hosting, no server; consequence is that server-only code in the repo cannot run in production and `NEXT_PUBLIC_*` values are frozen at build time (CI writes `.env.local` from a secret).
- **Direct client access to Firestore/Storage** guarded by `firestore.rules` and `storage.rules`; rules are default-deny and explicitly allow anonymous creation of submissions and anonymous resume uploads.
- **Auth gating of the entire tree** (`AuthProvider` renders nothing until auth state is known), which removes the page from prerendered HTML and delays all in-page data fetching until Firebase Auth initialises.
- **Cloud Functions as the AI/PII boundary**: model keys and Document AI credentials live in `functions/` and Vertex service identity, not in the browser.
- **CSS Modules plus a small global token sheet** (`globals.css`) with light and dark values via `prefers-color-scheme`; no component library, no Tailwind.
- **Two parallel chat implementations** (see Improvement Opportunities).

### Improvement Opportunities

- Resolve `ChatWidget.js` vs `ChatWidget.jsx`; give the widget an externally controllable open state (context or event) so other sections can open it.
- Remove or relocate the Next route handlers, or drop `output: "export"`; today they contradict each other.
- Move landing-page content (tab copy, college lists) to a data source (the intent proposes a public read-only Firestore collection) and read it client-side with graceful fallback to the bundled defaults.
- Stop gating `children` on auth for public pages so the landing page can be prerendered.
- Add Firestore indexes file, emulator config, tests, and an unbreakable lint script.
- Split `functions/index.js` (35 KB) by concern and remove secrets from tracked files.

## Interaction Diagrams

### 1. Landing page load and the (current) Explore Your Future tab interaction

```mermaid
sequenceDiagram
  participant U as Visitor
  participant B as Browser
  participant A as AuthProvider
  participant FA as Firebase Auth
  participant H as Home (page.js)
  participant EF as ExploreFuture
  U->>B: open /
  B->>A: render RootLayout
  A->>FA: onAuthStateChanged
  FA-->>A: user or null
  A->>H: render children (loading=false)
  H->>EF: mount
  EF-->>U: MBA tab shown from hard-coded contentData
  U->>EF: click another tab
  EF->>EF: setActiveTab (no network)
  U->>EF: click "Explore MBA Pathways"
  EF-->>U: nothing happens (no onClick)
```

Text fallback: the visitor loads the page, AuthProvider waits for Firebase Auth, then Home and ExploreFuture render; tab clicks only change local state; the pathways button is inert.

### 2. Admission Calculator submission and report

```mermaid
sequenceDiagram
  participant U as Visitor
  participant C as AdmissionCalculator
  participant ST as Storage
  participant FS as Firestore
  participant FN as Cloud Functions
  participant AI as Gemini / DocAI
  U->>C: choose resume
  C->>ST: uploadBytes resumes/ownerId/draftId/file
  C->>C: POST /api/ai/parse-resume-preview (needs Node server)
  C-->>U: pre-filled education and experience
  U->>C: submit form
  C->>FS: addDoc admission_submissions (status pending)
  FS-->>FN: onCreate triggers (notify, report)
  FN->>AI: parse resume, generate recommendations
  FN->>FS: update report, status completed
  C-->>U: router.push /dashboard?id=submissionId
  U->>FS: dashboard reads submission and report
```

Text fallback: resume goes to Storage, form is saved to Firestore, triggers generate the report with AI and write it back, and the dashboard reads it.

### 3. Chat message

```mermaid
sequenceDiagram
  participant U as Visitor
  participant W as ChatWidget.jsx
  participant F as admisunChat (HTTPS function)
  participant G as Vertex Gemini
  U->>W: click floating button, type message
  W->>F: POST {message}
  F->>G: generateContent with system prompt
  G-->>F: text
  F-->>W: {response}
  W-->>U: assistant bubble
```

Text fallback: the widget posts the single message to the function, which asks Gemini and returns plain text.

### 4. Proposed intent seam (informational, not implemented)

```mermaid
flowchart LR
  EFb["ExploreFuture MBA tab button"] --> Panel["MBA pathways panel (new)"]
  Panel -->|getDocs, client-side| FSn[("Firestore public collection (new)")]
  Panel -->|CTA| Anchor["#admission-calculator"]
  Panel -->|CTA| Chat["ChatWidget (needs open mechanism)"]
  Rules["firestore.rules: allow read, deny write (new match block)"] -.-> FSn
```

Text fallback: the existing inert button would reveal a panel that reads a new Firestore collection from the browser, with calls to action that scroll to the calculator or open the chat widget; `firestore.rules` needs a new read-only match block.
