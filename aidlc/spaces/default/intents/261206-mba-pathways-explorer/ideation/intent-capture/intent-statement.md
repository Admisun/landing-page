# Intent Statement: Explore MBA Pathways

## Problem Statement

- The "Explore MBA Pathways" button currently does nothing. [Q11]
- The wider goal is to help visitors with shortlisting, understanding the routes into an MBA, and seeing career and ROI outcomes. [Q1]
- This first version narrows that goal to curated cards that compare the four routes, with no profile-based shortlisting. [Q9]
- The cards are backed by researched data so that the functionality is effective. [desc]

## Target Customer

- Final-year undergraduates and working professionals, served equally. [Q2]

## Success Metrics

| Metric | Measure | Source |
|--------|---------|--------|
| Card engagement | Visitors expand a card or click a source or institution link | [Q10] |
| Tool click-through | Visitors click from a card to the admission calculator or consultant | [Q10] |
| Data freshness | Every listed pathway has a sourced record checked within the last 12 months | [Q10] |

## Initiative Trigger

- The button does nothing today, so the request is to implement the option and to research and add data to make it effective. [Q11]
- The existing card stats (140% ROI, 50+ colleges, 3 months placement time) are to be replaced with sourced figures from the researched data. [Q12]

## Initial Scope Signal

- Workflow-selected scope: `feature` (workflow-selected). [scope]
- Pathways the first version covers: Indian full-time MBA/PGDM, Executive MBA, Online/distance MBA and Study-abroad MBA. [Q4]
- The study-abroad MBA card summarises the route and links to the existing Study Abroad tab. [Q14]
- Experience: a static, curated list of pathway cards that needs no visitor input. [Q3]
- Data: researched from public sources and stored in the existing Firebase database so it can be edited without a deploy. [Q5]
- Every record carries a source and a last-checked date, and the domain expert's review is required before any record goes live, with records re-checked every 12 months. [Q13]
- You review and maintain the data for now. [Q15]
- Left out of this first version: personalised AI recommendations (chat or scoring) beyond simple matching. [Q8]

## Assumptions & Open Questions

- Numeric targets for the engagement metric (for example a click-through rate) were not defined. [assumption]
- The domain expert who reviews the data is still to be named, so the expert-review requirement has no assigned person yet. [assumption]
- Influencers beyond the named reviewer, and the reporting cadence, were not asked about and are marked unknown. [assumption]
