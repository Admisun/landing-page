# Business Overview

## Product

**Admisun** (package name `education-platform`) is a public, India-focused admissions-guidance landing site. It tells prospective students where they are likely to be admitted before they apply, and funnels them into an AI-assisted "Admission Calculator" that produces a college-recommendation report. Source of intent: `src/app/layout.js` metadata ("AI Admission Strategist | Know Where You'll Get In"), `src/components/Hero.js`, `REQUIREMENTS.md`.

## Audience

- Indian students (and parents) researching MBA, Engineering, Medical, Study Abroad, Executive Education and Upskilling options. MBA is the most developed vertical (CAT/XAT/GMAT test types, IIM/ISB/FMS-style data in `src/lib/collegeData.js`, MBA-first tab in `ExploreFuture`).
- Internal staff: every new submission triggers an email notification (`functions/emailNotifications.js`), and a "talk to consultant" Calendly link is in the Hero.

## Key Functionality (as implemented)

| Capability | Where | Status |
|---|---|---|
| Marketing landing page (Hero, Calculator, AI Strategist pitch, Explore Your Future) | `src/app/page.js` | Live |
| Admission Calculator: resume upload (PDF/image, 5 MB), AI resume pre-fill, education/test/budget/cities form, submit to Firestore | `src/components/AdmissionCalculator.js` | Live; anonymous or signed-in |
| AI report: university recommendations (Dream/Target/Safe), strengths, improvements, career outlook, produced by Gemini 2.5 Flash | `functions/index.js`, `src/lib/ai/universityRecommender.js`, `src/app/dashboard/page.js` | Live via Cloud Functions |
| Email/password and Google sign-in, profile, password reset | `src/context/AuthContext.js`, `src/app/{login,signup,forgot-password,profile}` | Live |
| Submission dashboard (`/dashboard?id=`) listing past submissions and reports | `src/app/dashboard/page.js` | Live for signed-in users |
| Floating AI chat widget (education Q&A) | `src/components/ChatWidget.jsx` (tracked), `ChatWidget.js` (untracked variant) | Live; two competing implementations |
| "Explore Your Future" tabbed explorer (6 domains with static copy and stats) | `src/components/ExploreFuture.js` | Live but static; the "Explore {tab} Pathways" button does nothing |
| Trust section (stats, testimonials) | `src/components/TrustSection.js` | Written, not mounted |
| Rule-based admission probability scoring | `src/lib/scoring.js` | Written, not used |
| Google Analytics event on report generation | `AdmissionCalculator.js`, `layout.js` | Live |

## Business Model Context

`REQUIREMENTS.md` records the intended revenue streams (enrollment success fees, premium routing for colleges, financial-product referrals, subscriptions) and later phases (college discovery, comparison, applications tracker, partner and college portals). Only Phase 1 (landing page plus calculator) exists in code. The requirements document still names a Supabase/Next 14/Vercel stack that the code does not use, so it should be read as product intent only.

## Active Intent Relevance

The current intent adds an "Explore MBA Pathways" panel to the Explore Your Future section, backed by a new public read-only Firestore collection. Business context that matters:

- `REQUIREMENTS.md` section 4 already calls for "college mini-cards per tab" (MBA: IIM-A, IIM-B, IIM-C, FMS, XLRI, SPJIMR) with emoji, name, city, fee, average package, a top tag pill and a "Check Chances" button. The new panel is a data-driven evolution of that requirement.
- The MBA tab is the default (first) tab, and its copy claims "Top Colleges 50+", "Avg. ROI 140%", "Placement Time 3 mos" as static numbers.
- A "Check Chances" style call to action would naturally scroll to the calculator (`#admission-calculator`) or open the chat widget.
- MBA data currently lives hard-coded in `src/lib/collegeData.js` (fees, average and highest packages, rank, NIRF, test types, tags, placement time) and in the system prompt of `/api/chat`. These are approximations; real data ingestion is explicitly deferred in `REQUIREMENTS.md` ("Data Assumptions (MVP)").

## Compliance / Data Handling Notes

- The calculator collects personal data (name, email via auth, education history, resumes, test scores) and stores it in Firestore and Storage; submissions can be created anonymously (`uid: "anonymous"`).
- Legal pages `/terms` and `/privacy` are linked in the footer but no routes exist for them (`src/app/` has no `terms` or `privacy`).
