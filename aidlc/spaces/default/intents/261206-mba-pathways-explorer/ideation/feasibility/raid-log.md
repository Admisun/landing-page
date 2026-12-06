# RAID Log: Explore MBA Pathways

Based on intent-statement.md, competitive-analysis.md, market-trends.md, build-vs-buy.md and feasibility-assessment.md.

## Risks

| ID | Risk | Likelihood | Impact | Mitigation |
|----|------|-----------|--------|-----------|
| R1 | Published fees or exam rules are wrong or outdated | High | High | Per-record source and last-checked date, accuracy note on every card, 12-month re-check, expert review |
| R2 | No domain expert is named, so the review gate stalls or is waived | Medium | High | Decide whether the project owner acts as reviewer until an expert is named |
| R3 | Public read rule is written too broadly and exposes other collections | Low | High | Scope the rule to the one collection and test it |
| R4 | Study Abroad tab has no MBA content to link to | Medium | Low | Decide the link target in design |

## Assumptions

| ID | Assumption |
|----|-----------|
| A1 | Firestore free-tier read volume is sufficient |
| A2 | Public sources allow factual data to be summarised with links |

## Issues

| ID | Issue |
|----|-------|
| I1 | The existing card stats (140% ROI, 50+ colleges, 3 months) have no source and are to be replaced |

## Dependencies

| ID | Dependency |
|----|-----------|
| D1 | Web research to collect the pathway records |
| D2 | Domain expert review before any record goes live |
| D3 | Deploying the new Firestore rule before the page can read the data |
