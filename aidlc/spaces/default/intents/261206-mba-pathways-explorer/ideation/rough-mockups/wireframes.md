# Wireframes: Explore MBA Pathways

Inputs: intent-statement.md (curated route comparison, four pathways), scope-document.md (inline panel from the button, sourced figures replace old stats), intent-backlog.md (panel and stats proto-units). Answers in rough-mockups-questions.md.

## Screen 1: Explore Your Future, MBA tab with the panel closed

```
+--------------------------------------------------------------+
| Explore Your Future                                          |
| [MBA*] [Engineering] [Medical] [Study Abroad] [Exec] [Upskill]|
|                                                              |
| +-----------+  Master of Business Administration             |
| |  image    |  Short description                             |
| |           |  [stat 1: sourced] [stat 2] [stat 3]           |
| +-----------+  [ Explore MBA Pathways  v ]                   |
+--------------------------------------------------------------+
```

Accessibility: h2 "Explore Your Future", h3 for the tab content title; landmark `section`; keyboard entry is the tab list, then the "Explore MBA Pathways" button, which exposes `aria-expanded="false"` and `aria-controls` for the panel.

## Screen 2: Panel open, desktop (four cards side by side)

```
+--------------------------------------------------------------+
| ... MBA card above, button now "Hide pathways ^"             |
+--------------------------------------------------------------+
| MBA pathways: compare four routes                      [Close]|
| Indicative figures, verify with the institution.             |
|                                                              |
| +----------+ +----------+ +----------+ +----------+          |
| | Full-time| | Executive| | Online / | | Study    |          |
| | MBA/PGDM | | MBA      | | distance | | abroad   |          |
| |----------| |----------| |----------| |----------|          |
| | Exams &  | | Exams &  | | Exams &  | | Exams &  |          |
| | eligib.  | | eligib.  | | eligib.  | | eligib.  |          |
| | Duration | | Duration | | Duration | | Duration |          |
| | & fees   | | & fees   | | & fees   | | & fees   |          |
| | Outcomes | | Outcomes | | Outcomes | | Outcomes |          |
| | Notable  | | Notable  | | Notable  | | Notable  |          |
| | instit.  | | instit.  | | instit.  | | instit.  |          |
| | Source / | | Source / | | Source / | | Source / |          |
| | checked  | | checked  | | checked  | | checked  |          |
| | [Calc]   | | [Calc]   | | [Calc]   | | [Calc]   |          |
| | [Consult]| | [Consult]| | [Consult]| | [Consult]|          |
| +----------+ +----------+ +----------+ +----------+          |
+--------------------------------------------------------------+
```

Accessibility: the panel is a `region` labelled by an h3; each card is an `article` with an h4; focus moves to the panel heading on open and returns to the button on close; Escape closes; all links and buttons reachable by keyboard in reading order.

## Screen 3: Panel open, mobile (cards stacked)

```
+----------------------+
| MBA pathways  [Close]|
| Indicative figures...|
| +------------------+ |
| | Full-time MBA    | |
| | Exams / eligib.  | |
| | Duration & fees  | |
| | Outcomes         | |
| | Institutions     | |
| | Source, checked  | |
| | [Calc] [Consult] | |
| +------------------+ |
| +------------------+ |
| | Executive MBA    | |
| | ...              | |
| +------------------+ |
|   (2 more cards)     |
+----------------------+
```

Accessibility: same heading structure; buttons at least 44px tall; no horizontal scroll.

## Screen 4: Loading, error and empty states

```
Loading:  [ skeleton card x4 ]   (aria-busy="true")
Error:    "Pathway data could not be loaded. Try again."  [Retry]
Empty:    "Pathway data is being updated. Check back soon."
```

Accessibility: error and empty text announced with `role="status"`.

## Card content (every card shows all fields)

| Field | Note |
|---|---|
| Route name | Full-time MBA/PGDM, Executive MBA, Online/distance MBA, Study-abroad MBA |
| Exams and eligibility | For example CAT/XAT/CMAT/NMAT, GMAT or GRE, work experience |
| Duration and fees | With currency and year |
| Outcomes | Typical placement or salary where a sourced figure exists |
| Notable institutions | A short list |
| Source and last checked | Link plus date, with the "indicative, verify with the institution" note |
| Actions | Admission calculator link, Talk to a consultant |

## Assumptions & Open Questions

- Showing every field on four side-by-side cards will be dense on narrower desktop widths; the stacked layout threshold is undecided. [assumption]
- The Study-abroad card's link to the existing Study Abroad tab is not shown here because that tab has no MBA content yet. [assumption]
