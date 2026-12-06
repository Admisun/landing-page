# Code Summary: Explore MBA Pathways

## What was built

An inline "Explore MBA Pathways" panel on the MBA tab of `ExploreFuture`. It reads published records from the Firestore collection `mba_pathways` in the browser (static export, no server code) and shows up to four route cards in the fixed order full-time, executive, online, study-abroad. The three MBA stat slots are computed from the records.

## Files

Created:
- `src/lib/mbaPathways.js`: pure logic (`normalizeRecord`, `selectPublished`, `isOutdated`, `formatFee`, `displayValue`, `safeUrl`, `buildStats`, plus `formatLastChecked`, `parseIsoDate`).
- `src/lib/mbaPathways.test.js`: 26 Vitest tests.
- `src/lib/firebase/pathways.js`: `fetchPublishedPathways()` with `where('published', '==', true)`.
- `src/components/MbaPathwaysPanel.js` and `.module.css`: the panel.
- `data/mba-pathways.seed.json`: four researched records, all `published: false`.
- `scripts/seed-mba-pathways.mjs`: loads the seed with firebase-admin; credentials from the environment only; refuses to run without them.

Modified:
- `src/components/ExploreFuture.js`: loads records at mount, toggles the panel, closes it on tab change, shows computed stats, `id="explore-future"`.
- `src/components/ChatWidget.js` and `ChatWidget.jsx`: listen for the `admisun:open-chat` window event; `ChatWidget.js` has its own open state when `isOpen` is not passed.
- `firestore.rules`: only the `mba_pathways` match block added.
- `package.json` and `package-lock.json`: `vitest` dev dependency and a `test` script.

## Deviations from the plan

- `fee.period` (optional text, for example "per year") was added to the record. The plan does not name it. Without it the study-abroad figure (about Rs 20 to 30 lakh per year, per the research) would read as a programme total. It is set only where a source states it.
- `vitest` is pinned to `^3.2.7`, not the latest 5.x: `npm install -D vitest` failed with a peer-dependency conflict against `@types/node` ^20 in this repo. `@types/node` was left unchanged.
- "Admission calculator" scrolls with a small click handler that offsets by the sticky header height, instead of a `scroll-margin-top` rule on the calculator section, so `AdmissionCalculator` files stay untouched. The plain `#admission-calculator` href remains as the fallback.
- `npm install` rewrote a large part of `package-lock.json` (npm's normal lockfile update); review the lockfile diff before committing.

## What was run

- `npx vitest run src/lib/mbaPathways.test.js`: 26 passed.
- `npx eslint` on `src/lib/mbaPathways.js`, `src/lib/firebase/pathways.js`, `src/components/MbaPathwaysPanel.js`, `src/components/ExploreFuture.js`: 0 errors, 1 warning (`@next/next/no-img-element` on the existing raw `<img>`, not new). ESLint on the two chat widget files, the test file and the seed script: clean.
- `npx next build`: succeeded and wrote the git-ignored `out/` and `.next/`. It also edited `next-env.d.ts` automatically; that edit was reverted by hand.

## Not run or not verified

- The seed script was not run (needs credentials and writes to a real database), not even in a dry run.
- The Firestore rule was not deployed and has no test; the read was not exercised against Firestore.
- The UI was not opened in a browser: keyboard use, focus handling, layout at desktop and phone widths, the 2-second load figure (NFR1) and the chat opening from the cards are for the owner's manual check (see `unit-test-instructions.md`).
- No component tests exist (the plan scopes automated tests to the pure logic).

## Seed data notes

All figures come from `market-trends.md` and `competitive-analysis.md`. Fields with no sourced figure are `null` (full-time duration, fees and outcomes; online exams and eligibility; study-abroad eligibility and institutions; outcomes everywhere). The executive fee range runs from about Rs 31 lakh (IIMs, roughly) to Rs 36.2 lakh (IIM Ahmedabad PGPX, 2027-28); the sources differ by year, so `fee.year` is null and the 2027-28 figure is named in the institution entry. The first record (full-time) is the walking-skeleton sample.

## Follow-up changes after approval (2026-12-06)

These were made after Code Generation and Build and Test were approved, at the owner's request. They are recorded here so the record matches the code.

- **Seed script options.** `scripts/seed-mba-pathways.mjs` gained `--publish=<ids|all>`, `--unpublish=<ids|all>`, `--list`, `--dry-run` and `--key=<file>`, and `package.json` gained a `pathways` script. `--update` still never changes `published`. Run against the real project: four records created, all four published at the owner's instruction, then updated with the enriched data below.
- **Second research pass.** The seed data now carries more detail from more sources: sourced Indian MBA fees and placement figures (IIM Ahmedabad, IIM Calcutta, ISB Class of 2026 from ISB's own release), XAT eligibility, executive-MBA experience rules including XLRI GMP, named online-MBA universities with fee ranges and UGC-DEB wording, and INSEAD and London Business School fees quoted in their own currencies. Each figure names its year or batch. Many sources are third-party and some disagree; the executive and online figures are the least certain.
- **New record field `extraSources`.** An optional list of up to 5 labelled http(s) links, shown on each card under "More sources". It is not in requirements.md; it supports the owner's request for more sources. Added in `src/lib/mbaPathways.js` (`normalizeExtraSources`, `MAX_EXTRA_SOURCES`), `MbaPathwaysPanel.js` and its CSS module.
- **Tests.** The suite grew from 26 to 30 tests (extra-source handling and a seed check); all pass. ESLint on the changed files is clean.
- **Live data.** The four Firestore records in `mba_pathways` are published and visible to anyone who can reach the site's read path. They were not reviewed one by one against their sources before publishing.
- **Not done.** No new build or browser check after these changes; the deployed site has not been updated (nothing is committed or pushed).
