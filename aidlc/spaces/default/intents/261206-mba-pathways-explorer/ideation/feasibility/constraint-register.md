# Constraint Register: Explore MBA Pathways

Derived from intent-statement.md, competitive-analysis.md, market-trends.md, build-vs-buy.md and the feasibility answers.

| ID | Type | Constraint | Source |
|----|------|-----------|--------|
| C1 | Technical | The site is a static export, so data must be read from the browser, not on the server | next.config.mjs; feasibility Q1 |
| C2 | Technical | The new pathway collection must be public read-only, with writes only via the Firebase console or admin SDK | feasibility Q1, Q2 |
| C3 | Technical | Existing Firestore rules cover only users, submissions and resumes; a rule for the new collection must be added and deployed | firestore.rules |
| C4 | Regulatory/legal | Fees, placements and exam rules change yearly, so every card shows an accuracy note, source link and last-checked date | feasibility Q3 |
| C5 | Organizational | Domain expert review is required before any record goes live; the expert is not yet named | intent-statement.md |
| C6 | Organizational | The project owner reviews and maintains the data for now | intent-statement.md |
| C7 | Data | Build the data ourselves from public sources, preferring official sources over aggregator pages | build-vs-buy.md; market-trends.md |
| C8 | Scope | No profile-based shortlisting, matching, scoring or AI recommendations in this version | intent-statement.md |
| C9 | Timeline | No fixed deadline; data quality matters most | feasibility Q4 |

## Assumptions & Open Questions

- No release freeze or competing priority exists (answered None). [assumption]
