# Code Generation Plan: Explore MBA Pathways

## Summary

- Builds: an inline "Explore MBA Pathways" panel with four sourced route cards, read from a new public Firestore collection, plus researched seed data
- Touches: `src/components/ExploreFuture.js`, new `src/components/MbaPathwaysPanel.*`, new `src/lib/mbaPathways.js`, `src/lib/firebase/pathways.js`, `firestore.rules`, both chat widget files, new `data/` and `scripts/` seed files, `package.json`
- Tests: about 14 unit tests for the data-handling logic (Vitest), plus a manual browser check
- Adds: 1 data-model element no requirement names exactly (the `routeKey` and `order` fields); see Assumptions

Inputs: requirements.md (FR1-FR6, NFR1-NFR6), the code knowledge base at `aidlc/spaces/default/codekb/landing-page/`, team-practices.md (test-after, match existing style, Firestore rule deployed by hand first). Express runs with no Units, so this is one build.

## Assumptions

- The three closed-card stats (FR4.1, which the review found undefined) are: **Routes covered** (count of published records), **Institutions listed** (count of distinct notable institutions across published records) and **Last checked** (most recent last-checked date). They replace "140% ROI", "50+ colleges" and "3 months", which had no source. This is the developer's call, not a requirement; change it here if you want different stats. Added by step 3.
- Record fields beyond the named ones: `routeKey` (one of `full-time`, `executive`, `online`, `study-abroad`) ties a record to a route and `order` sets display order; if two published records share a `routeKey`, the one with the lower `order` is shown. Added by step 3.
- Fee rupee amounts and the conversion date are stored in the record (`fee.inrMin`, `fee.inrMax`, `fee.rateDate`), entered by hand with the source, not computed in the browser.
- `lastChecked` must be a `YYYY-MM-DD` date; a missing or invalid date shows "Not available" and the record is treated as outdated; a future date is treated as today.
- The Firestore rule only allows reading records where `published == true`, so drafts stay private; queries must filter on `published == true`.
- Seed records are loaded with `published: false`. The project owner reviews them and sets `published` in the Firebase console (FR6.2). Until then the panel shows the "being updated" message and the closed-card stats are hidden.
- The chat widget: `ChatWidget.js` (untracked, takes `isOpen/onOpen/onClose` props the layout never passes) and `ChatWidget.jsx` (tracked) share one import path. Both get the same small change: they open on a `admisun:open-chat` window event, and `ChatWidget.js` falls back to its own state when the props are absent. Neither file is deleted.
- Retry (FR3.3) re-runs the read. Opening the panel while loading shows the placeholder cards.
- Closing the panel when the tab changes (FR1.3) is built as written in requirements.md.
- Source links render only when they start with `https://` or `http://` and open with `rel="noopener noreferrer"`; all record text renders as text.

## Plan steps

- [x] **Step 1: Project structure and production configuration skeleton.** Create `data/`, `scripts/`, and the new component and lib files listed below. Add the `mba_pathways` rule to `firestore.rules`: `match /mba_pathways/{id} { allow read: if resource.data.published == true; allow write: if false; }`, nothing else changed. (FR3.1, NFR2, NFR6)
- [x] **Step 2: Verify the test runner and record the exact command.** The repo has no runner. Add `vitest` as a dev dependency and a `test` script (`vitest run`); the unit-scoped command is `npx vitest run src/lib/mbaPathways.test.js`. (NFR5, team-practices.md)
- [x] **Step 3: Data model and pure logic, `src/lib/mbaPathways.js`.** Implement and name: record fields `routeKey`, `order`, `name`, `summary`, `exams`, `eligibility`, `duration`, `fee` (`currency`, `min`, `max`, `year`, `inrMin`, `inrMax`, `rateDate`), `outcomes`, `institutions`, `sourceUrl`, `lastChecked`, `published`. Functions: `normalizeRecord`, `selectPublished` (published only, valid `routeKey`, duplicates resolved by `order`, sorted in the fixed route order), `isOutdated(lastChecked, today)`, `formatFee(fee)`, `displayValue(value)` ("Not available"), `safeUrl(url)`, `buildStats(records)`. (FR2.1-FR2.7, FR4.1, FR6.3, NFR2)
- [x] **Step 4: Tests for step 3 (test-after).** Write and run `src/lib/mbaPathways.test.js` covering each function with a happy path and error or edge cases (missing field, invalid date, future date, duplicate route, unknown route, unsafe URL, no published records). (NFR5)
- [x] **Step 5: Data access, `src/lib/firebase/pathways.js`.** `fetchPublishedPathways()` reads `mba_pathways` with `where('published', '==', true)` from the existing `db` handle, returns normalized records, and throws a clear error on failure. (FR3.1, FR3.3)
- [x] **Step 6: Walking-skeleton check (team practice).** Add one clearly marked sample record to the seed file and document, in `unit-test-instructions.md`, how the owner deploys the rule, loads the record and confirms the page reads it end to end. This is a manual step; it cannot be run from here. (team-practices.md)
- [x] **Step 7: Panel component, `src/components/MbaPathwaysPanel.js` and `.module.css`.** Region labelled by an h3, Close control, Escape closes, four cards side by side on wide screens and stacked on narrow ones using existing CSS tokens, placeholders with `aria-busy="true"`, error state with Retry, empty state, "Not available" fields, "may be outdated" label, accuracy note, source link and last-checked date on every card, action buttons at least 44px tall, `data-testid` attributes. (FR1.1-FR1.2, FR2, FR3.2-FR3.4, NFR3, NFR4)
- [x] **Step 8: Wire `src/components/ExploreFuture.js`.** Load the records once at mount, toggle the panel from the "Explore MBA Pathways" button (`aria-expanded`, `aria-controls`), close it on tab change, and show the computed stats in the three MBA stat slots (hidden if loading fails or nothing is published). Add an `id` to the section. Other tabs unchanged. (FR1, FR3.1, FR4)
- [x] **Step 9: Card actions.** "Admission calculator" links to `#admission-calculator`, with `scroll-margin-top` so the sticky header does not cover it; "Talk to a consultant" dispatches the `admisun:open-chat` window event; the Study-abroad card also links to the Study Abroad tab by switching the active tab. (FR5)
- [x] **Step 10: Chat widget change.** Add the `admisun:open-chat` listener to both `ChatWidget.js` and `ChatWidget.jsx`; give `ChatWidget.js` its own open state when `isOpen` is not passed. (FR5.2)
- [x] **Step 11: Researched seed data and script.** `data/mba-pathways.seed.json` with four records from the Market Research findings, each with a source link and last-checked date, `published: false`; `scripts/seed-mba-pathways.mjs` loads them with firebase-admin using credentials from the environment (nothing hardcoded). Fields with no sourced figure are `null`. (FR6.1-FR6.3; market-trends.md)
- [x] **Step 12: Configuration.** Add the `test` script and dev dependency to `package.json`; no other configuration changes.
- [x] **Step 13: Documentation and traceability.** Write `code-summary.md` and `traceability.json`, noting what was and was not run.

## Not built (out of scope or blocked)

- Analytics events and deep links (deferred); filtering or sorting; an admin screen; Firebase App Check.
- Deploying the Firestore rule or loading seed data into Firestore: done by the owner by hand, as the team's practice says.

## Testing Contract

```json
{
  "version": 1,
  "methodology": "test-after",
  "source": "team",
  "ordering": "Implement each testable layer, then write and run that layer's tests.",
  "scope": "express",
  "test_strategy": "minimal",
  "project_type": "brownfield",
  "applicable_notes": [
    {
      "layer": "org",
      "text": "We treat tests as a first-class deliverable in every Bolt. The specific\nmethodology (TDD, BDD, ATDD, or classic test-after) is affirmed at\npractices-discovery and recorded in `team.md` under this heading with explicit\n`Methodology` and `Ordering` fields; Code Generation resolves those fields\nindependently from coverage, tooling, and scope notes.\n\nWhen no posture has been affirmed, our default per scope is:\n- **Methodology**: test-after\n- **Ordering**: implement each applicable testable layer, then write and run\n  that layer's tests.\n- `mvp`, `enterprise`, `feature`, `infra` add an 80% line-coverage\n  floor and CI execution before merge.\n- `bugfix`, `security-patch` add a targeted regression for the specific\n  bug/vulnerability and require the existing suite to remain green.\n- `express` uses the Minimal strategy: requirement-driven unit tests (one per\n  requirement, with a happy-path floor per component); existing tests remain\n  green.\n- `poc`, `refactor`, `workshop`, `classic` add no extra new-test floor and require the\n  existing suite to remain green.\n\nThe active `Test Strategy` still applies in every scope and determines test\nvolume/types. Scope floors are additive; they never reduce or replace the\nselected strategy.\n\nBuild and Test verifies defined coverage floors and affirmed quality targets;\nthey may not be weakened to make a step pass.\n\nAffirm a stricter posture in `team.md` if the team commits to one."
    },
    {
      "layer": "team",
      "text": "- **Methodology**: test-after\n- **Ordering**: Implement each testable layer, then write and run that layer's tests.\n- **Methodology evidence**: Q3 answer A. The team chose test-after, plus a manual browser check. The repo has no test files and no runner (no jest, vitest, playwright or testing-library in `package.json`), so this is a decision rather than an existing habit.\n- We add a small test runner for data-handling logic (for example, mapping documents to view models and filtering) and do a manual check in the browser for the UI.\n- Observation: CI runs no tests, lint or type check; it only installs and runs `next build`.\n- Observation: Firestore rules have no tests and `firebase.json` has no emulator config."
    }
  ],
  "obligations": {
    "strategy": "minimal",
    "strategy_volume": [
      "One verifiable test per requirement at the narrowest effective level.",
      "At least one happy-path unit test per component.",
      "Unit tests are the default; a bugfix/security scope floor may require an integration or E2E regression when that is the narrowest level that reproduces the defect."
    ],
    "scope_floor": [
      "Keep the existing test suite green.",
      "This scope adds no extra new-test floor beyond the selected test strategy."
    ],
    "combination_rule": "Apply every selected-strategy obligation and every scope-floor obligation; neither replaces the other, and a targeted scope regression may add the narrowest necessary test type beyond the strategy default."
  },
  "plan_profile": {
    "methodology": "test-after",
    "runner_step": "Verify the existing test runner/configuration and record the exact unit-scoped command.",
    "runner_ready_before_first_test": true,
    "testable_layers": [
      "Data model / database behavior",
      "Repository / data access",
      "Business logic",
      "API / endpoint",
      "Frontend behavior"
    ],
    "steps": [
      "Project structure and production configuration skeleton.",
      "Verify the existing test runner/configuration and record the exact unit-scoped command.",
      "Data model / database behavior - implement.",
      "Data model / database behavior - write and run its tests after implementation.",
      "Repository / data access - implement.",
      "Repository / data access - write and run its tests after implementation.",
      "Business logic - implement.",
      "Business logic - write and run its tests after implementation.",
      "API / endpoint - implement.",
      "API / endpoint - write and run its tests after implementation.",
      "Frontend behavior - implement.",
      "Frontend behavior - write and run its tests after implementation.",
      "Environment/build configuration.",
      "Documentation and traceability."
    ]
  },
  "input_sha256": "sha256:c77ce27190e789f4da52705e3781376c9b2288469f66f30d4d30a827500c6d7e",
  "contract_sha256": "sha256:1ffbead6026cfa649d0f89982ae4b43d078b36269d7ad55eb37342dad9c37b61"
}
```
