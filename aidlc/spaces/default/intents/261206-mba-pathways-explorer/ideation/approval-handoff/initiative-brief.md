# Initiative Brief: Explore MBA Pathways

Compiled from intent-statement.md, stakeholder-map.md, competitive-analysis.md, feasibility-assessment.md, constraint-register.md, scope-document.md, intent-backlog.md and wireframes.md.

## Intent and problem

The "Explore MBA Pathways" button on the MBA tab does nothing today. The first version gives visitors curated, researched cards that compare four MBA routes, for final-year undergraduates and working professionals equally. No profile-based shortlisting or AI recommendations.

## Market validation

Existing portals (Shiksha, Collegedunia, Careers360) cover MBA routes in separate articles with conflicting figures. The differentiator is a side-by-side comparison of Indian full-time, Executive, Online/distance and Study-abroad routes, with a source and last-checked date on every record.

## Feasibility and risk highlights

- Feasible with low technical risk; the site is a static export, so data is read from the browser from a new public read-only Firestore collection.
- Main risk is data accuracy (sources disagree on fees and requirements). Mitigations: source link, last-checked date and an "indicative, verify with the institution" note on each card, 12-month re-check.
- The domain expert is not named; the project owner acts as reviewer until one is.

## Scope boundary

| In | Deferred | Out |
|----|----------|-----|
| Researched and reviewed records for four routes; inline pathways panel with four cards; Firestore collection, rule and read; sourced stats replacing the old ones | Analytics events; deep links | Profile-based matching, scoring and AI recommendations |

## Concept visuals

Inline panel under the MBA card, four cards side by side on desktop and stacked on mobile, every field visible. See wireframes.md.

## Decisions taken at handoff

- Study-abroad card links to the existing Study Abroad tab.
- Closed-card stats load from Firestore at page load and are hidden if loading fails.
- Calculator button scrolls to the existing calculator section; consultant button opens the existing chat widget; the route is not passed on.

## Team plan

Team Formation was skipped; this is a solo or small-team project.

## Recommendation

Go. Sequence is data first, then the Firestore path, then the panel, then the stats (intent-backlog.md).

## Assumptions & Open Questions

- Review findings accepted as risk at earlier gates remain open, including partial-data states, mobile comparison and the engagement metric wording. [assumption]
- Engagement and click-through cannot be measured in the first release because analytics events are deferred. [assumption]
