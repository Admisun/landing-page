# Intent Backlog: Explore MBA Pathways

Prioritised with MoSCoW. Proto-units follow the data-first sequence from scope-definition-questions.md. Inputs: intent-statement.md, feasibility-assessment.md, constraint-register.md.

| Rank | Proto-unit | MoSCoW | Depends on | Notes |
|------|-----------|--------|-----------|-------|
| 1 | Research and curate pathway records (four routes, sourced, dated) | Must | none | Web research from official sources; expert review before going live |
| 2 | Firestore collection, security rule and data load | Must | 1 | Public read-only; writes via console or admin SDK |
| 3 | Pathways panel/modal opened from the button | Must | 2 | One card per route with accuracy note, source link and date |
| 4 | Replace MBA tab stats with sourced figures | Must | 1, 2 | Replaces 140% ROI, 50+ colleges, 3 months |
| 5 | Analytics events for card expansion and link clicks | Could | 3 | Needed to measure the engagement metrics |
| 6 | Deep links to a single pathway | Could | 3 | |

## Value stream

Researched record (source and date) -> expert review -> Firestore record -> card in panel -> visitor compares routes.

## Assumptions & Open Questions

- Proto-unit ordering reflects the data-first preference; sizes were not estimated. [assumption]
