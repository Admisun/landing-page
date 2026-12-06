# User Flow: Explore MBA Pathways

Inputs: intent-statement.md, scope-document.md, intent-backlog.md and the answers in rough-mockups-questions.md.

## Happy path

```
Visitor lands on page
  -> scrolls to Explore Your Future (MBA tab is first)
  -> presses "Explore MBA Pathways"
  -> panel expands under the MBA card; focus moves to the panel heading
  -> panel loads the four route records from the database
  -> visitor compares the four cards (exams, duration and fees, outcomes, institutions)
  -> checks source link and last-checked date
  -> presses "Admission calculator" or "Talk to a consultant"
```

## Alternate paths

```
Data still loading        -> skeleton cards, then cards
Data fails to load        -> error message with Retry
No records published yet  -> "being updated" message
Visitor presses Close/Esc -> panel collapses; focus returns to the button
Visitor switches tab      -> panel closes with the MBA tab
```

## Information architecture

```
Explore Your Future (h2)
  Tab content title (h3)
    Pathways panel (h3, region)
      Route card (h4) x4
        Exams and eligibility
        Duration and fees
        Outcomes
        Notable institutions
        Source and last checked
        Actions
```

## Assumptions & Open Questions

- Closing the panel when the visitor switches tabs is assumed, not asked. [assumption]
