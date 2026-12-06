# Feasibility Assessment: Explore MBA Pathways

Inputs: intent-statement.md (curated route-comparison cards, four pathways, Firebase-stored researched data), competitive-analysis.md (side-by-side differentiator), market-trends.md (pathway facts and conflicting figures), build-vs-buy.md (build the data ourselves).

## Verdict

Technically feasible with low risk. The main risk is data quality, not engineering.

## Technical viability

| Area | Finding | Evidence |
|---|---|---|
| Framework | Next.js 16 with React 19, built as a static export (`output: "export"` in next.config.mjs), deployed with gh-pages | package.json, next.config.mjs |
| Existing UI | `src/components/ExploreFuture.js` already has an MBA tab with title, description, three hard-coded stats, and an "Explore MBA Pathways" button that has no action | ExploreFuture.js |
| Database | Firestore is already used (`admission_submissions`, `parsed_resumes`) with browser SDK in `src/lib/firebase/config.js` | firestore.rules, src/lib/firebase |
| Data path | Static export cannot read Firestore on the server, so pages read a new collection from the browser. This needs a public read-only rule for the new collection (for example `mba_pathways`) and no client writes | decision Q1 |
| Editing | Records are edited in the Firebase console, which bypasses security rules, so no admin UI or write rules are needed | decision Q2 |
| Accuracy | Each card shows an "indicative, verify with the institution" note, source link and last-checked date | decision Q3 |

## Risks

- Researched sources disagree (for example ISB PGPpro fees INR 35.9 lakh vs Rs 33.7 lakh; online MBA fees Rs 62,000 to Rs 2.5 lakh), so published figures need expert review.
- Public read access to a new collection exposes the data to scraping; acceptable because the data is public information.
- An unnamed domain expert (intent-statement.md assumption) means the review gate has no owner yet.

## Recommendation

Proceed. Use a read-only Firestore collection, per-record source and last-checked fields, and the visible accuracy note.

## Assumptions & Open Questions

- Firestore free-tier read volume is assumed sufficient for expected traffic; not measured. [assumption]
- Whether the page should fall back to bundled data if Firestore is unreachable was not asked. [assumption]
