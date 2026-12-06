# Scope Document: Explore MBA Pathways

Based on intent-statement.md, feasibility-assessment.md, constraint-register.md and the scope answers.

## In scope (first release)

| Item | Detail | Source |
|------|--------|--------|
| Reviewed pathway records | Researched, expert-reviewed records for the four routes (Indian full-time MBA/PGDM, Executive, Online/distance, Study-abroad), each with a source link and last-checked date | scope Q1; intent-statement.md |
| Pathways view | Opened from the "Explore MBA Pathways" button as a panel or modal inside Explore Your Future; one card per route with exams and eligibility, duration and fees, outcomes and notable institutions | scope Q1, Q4; competitive-analysis.md |
| Firestore read path | New public read-only collection and security rule, read from the browser, writes only by admin | scope Q1; feasibility-assessment.md; constraint-register.md C1-C3 |
| Replace old stats | The MBA tab stats (140% ROI, 50+ colleges, 3 months) are replaced with sourced figures | scope Q5; intent-statement.md |
| Accuracy note | Each card shows "indicative, verify with the institution", the source link and the last-checked date | constraint-register.md C4 |

## Deferred (nice-to-have, after first release)

| Item | Source |
|------|--------|
| Analytics events for card expansion and link clicks (engagement is therefore not measured in the first release) | scope Q2, Q5 |
| Deep links to a single pathway | scope Q2 |

## Out of scope

- Profile-based shortlisting, matching, scoring and AI recommendations (intent-statement.md, constraint-register.md C8).
- Fallback bundled data and filtering or sorting were selected as neither must-have nor deferred, so they are not planned. [assumption]

## Sequencing

Data first: research and review the records, then build the view (scope Q3).

## Assumptions & Open Questions

- Fallback bundled data and filtering or sorting are treated as not planned because the answers did not place them in either list. [assumption]
- The success metrics for engagement and click-through in intent-statement.md cannot be measured until analytics events are built. [assumption]
