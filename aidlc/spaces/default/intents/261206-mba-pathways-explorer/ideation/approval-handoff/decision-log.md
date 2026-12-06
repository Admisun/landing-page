# Decision Log: Ideation

| Stage | Decision | Choice |
|-------|----------|--------|
| Intent Capture | Visitors | Final-year undergraduates and working professionals equally |
| Intent Capture | Experience | Static curated pathway cards, no profile-based shortlisting |
| Intent Capture | Pathways | Indian full-time MBA/PGDM, Executive, Online/distance, Study-abroad |
| Intent Capture | Data | Researched, stored in Firebase, expert review before live, 12-month re-check |
| Market Research | Benchmarks | Shiksha, Collegedunia, Careers360, PaGaLGuY, official sources |
| Market Research | Data sourcing | Build ourselves from public sources |
| Feasibility | Data path | New public read-only Firestore collection read from the browser |
| Feasibility | Editing | Firebase console |
| Feasibility | Accuracy | Visible note, source link and last-checked date on every card |
| Scope Definition | Must-have | Reviewed records, pathways view, Firestore read path, sourced stats |
| Scope Definition | Deferred | Analytics events, deep links |
| Scope Definition | Sequencing | Data first |
| Team Formation | Skipped | Solo or small team |
| Rough Mockups | Layout | Inline panel, four cards side by side, everything visible |
| Rough Mockups | Actions | Admission calculator and Talk to a consultant |
| Rough Mockups | Accessibility | WCAG 2.1 AA, desktop and mobile equally |
| Approval & Handoff | Go/no-go | Go |
| Approval & Handoff | Expert rule | Project owner reviews until an expert is named |
| Approval & Handoff | Study-abroad link | Link to the existing Study Abroad tab |
| Approval & Handoff | Closed-card stats | Firestore at page load, hidden on failure |
| Approval & Handoff | Action destinations | Existing calculator section and chat widget; route not passed on |

Sources: intent-statement.md, competitive-analysis.md, feasibility-assessment.md, scope-document.md, wireframes.md, approval-handoff-questions.md.
