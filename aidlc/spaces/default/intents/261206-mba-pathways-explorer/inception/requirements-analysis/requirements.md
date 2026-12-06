# Requirements: Explore MBA Pathways

Sources: intent-statement.md, scope-document.md, business-overview.md, architecture.md, code-structure.md, team-practices.md and the answers in requirements-analysis-questions.md. Origins are given as the question or upstream document each requirement comes from; none is new to Inception.

## Intent analysis

Visitors to the landing page can open an "Explore MBA Pathways" panel under the MBA card and compare four MBA routes (Indian full-time MBA/PGDM, Executive MBA, Online/distance MBA, Study-abroad MBA) as researched, sourced cards. The request is an enhancement of an existing component (`ExploreFuture.js`) with a new read-only data collection. Complexity is standard: one component, one collection, one security rule. (intent-statement.md, scope-document.md)

## Functional requirements

### FR1. Pathways panel

- FR1.1 Pressing "Explore MBA Pathways" on the MBA tab expands an inline panel under the MBA card; the button exposes `aria-expanded` and `aria-controls`. (scope-document.md; rough mockups)
- FR1.2 The panel has a Close control and closes on Escape; focus moves to the panel heading on open and returns to the button on close. (WCAG 2.1 AA decision)
- FR1.3 Switching to another tab closes the panel. (user-flow.md assumption, not yet confirmed)

### FR2. Pathway cards

- FR2.1 The panel shows one card per published route record, up to four, in this order: Indian full-time MBA/PGDM, Executive MBA, Online/distance MBA, Study-abroad MBA.
- FR2.2 Each card shows: route name and one-line summary, entry exams and eligibility, duration and fees, typical outcomes, notable institutions, source link, last-checked date. (Q1; market-research Q3)
- FR2.3 Fees show the original currency and an approximate rupee amount with the conversion date. (Q2)
- FR2.4 A field with no sourced figure shows "Not available". (Q3)
- FR2.5 A record whose last-checked date is more than 12 months before today shows a "may be outdated" label and is still displayed. (Q4)
- FR2.6 Every card shows the note "Indicative, verify with the institution", its source link and its last-checked date. (feasibility Q3)
- FR2.7 Only records with the published flag set are shown; if fewer than four are published, the published cards alone are shown. (Q5; Q1 published flag)

### FR3. Data loading

- FR3.1 The page reads the pathway records from the Firestore collection `mba_pathways` in the browser once at page load. (approval-handoff Q4; feasibility Q1)
- FR3.2 While loading, the panel shows placeholder cards with `aria-busy="true"`. (Q6)
- FR3.3 If the read fails, the panel shows "Pathway data could not be loaded. Try again." with a Retry control. (wireframes.md)
- FR3.4 If no records are published, the panel shows "Pathway data is being updated. Check back soon." (wireframes.md)

### FR4. MBA card statistics

- FR4.1 The three stat slots on the closed MBA card show figures computed from the loaded records, each traceable to a source, replacing "140% ROI", "50+ colleges" and "3 months". (intent-statement.md; scope Q5)
- FR4.2 If the records fail to load, the stats are hidden. (approval-handoff Q4)

### FR5. Card actions

- FR5.1 "Admission calculator" scrolls to the existing section `#admission-calculator`; the target is not obscured by the sticky header. (approval-handoff Q5; code-structure.md)
- FR5.2 "Talk to a consultant" opens the existing chat widget; the route is not passed on. (approval-handoff Q5)
- FR5.3 The Study-abroad card also links to the existing Study Abroad tab. (approval-handoff Q3)

### FR6. Data management

- FR6.1 Records are created and edited in the Firebase console; no admin screen is built. (feasibility Q2)
- FR6.2 A record's published flag is set only after review by the project owner, who acts as reviewer until a domain expert is named. (approval-handoff Q2)
- FR6.3 Each record stores a source link and a last-checked date. (intent-statement.md)

## Non-functional requirements

- NFR1 Performance: cards are visible within 2 seconds of opening the panel for 95% of opens on a normal broadband connection. (Q6)
- NFR2 Security: the `mba_pathways` collection allows public read and no client writes; no other rule changes; no personal data is stored in it. (Q7)
- NFR3 Accessibility: the panel meets WCAG 2.1 AA, including keyboard operation, visible focus and screen-reader labels. (rough-mockups Q6)
- NFR4 Responsiveness: the panel works on desktop and mobile equally, with no horizontal scrolling, and action controls at least 44 pixels tall on mobile. (rough-mockups Q5)
- NFR5 Testability: the data-handling logic (mapping records to cards, fee display, outdated check, stats) is covered by automated tests; the UI gets a manual browser check. (team-practices.md)
- NFR6 Static export: the feature adds no server-side code. (feasibility; architecture.md)

## Constraints

- The site is a static export, so data is read from the browser. (architecture.md)
- The Firestore rule is deployed by hand before the site goes out. (team-practices.md)
- New code matches existing style and ESLint's Next.js rules; no new formatter. (team-practices.md)
- The first build step proves the Firestore read and rule with one record end to end. (team-practices.md)

## Assumptions

- Closing the panel when the visitor switches tabs (FR1.3) is assumed, not asked. [assumption]
- The "may be outdated" threshold uses the visitor's clock; clock skew is ignored. [assumption]
- Both the chat widget copies (`ChatWidget.js` and `ChatWidget.jsx`) must be reconciled before FR5.2 can work; which is canonical is undecided. [assumption]

## Out of scope

- Profile-based shortlisting, matching, scoring and AI recommendations. (intent-statement.md)
- Analytics events and deep links, deferred. (scope-document.md)
- Filtering or sorting of cards. (scope-document.md assumption)
- An admin editing screen. (feasibility Q2)

## Open questions

- Which chat widget file is canonical, and how the panel opens it. (code knowledge base concern)
- Named domain expert. (intent-statement.md)
- Engagement and click-through cannot be measured until analytics are built. (scope-document.md)
