# Build vs Buy vs Partner: Pathway Data

Decision confirmed in Q4: build the data ourselves by researching public sources and curating records by hand.

## Options considered

| Option | Pros | Cons |
|---|---|---|
| Build (chosen) | Full control of wording and structure; no licence cost; fits the side-by-side differentiator | Manual effort; data goes stale; accuracy depends on reviewers |
| Buy or license a dataset | Faster, broader coverage | Cost, licence limits, and generic structure not shaped for four-route comparison |
| Partner with a portal or institution | Fresh data, credibility | Dependence, possible commercial conflicts, slower to agree |

## Implications of building

- Each record should carry a source link and a last-checked date, because the researched sources disagree (for example ISB PGPpro fees of INR 35.9 lakh vs Rs 33.7 lakh).
- Prefer official sources (IIM, ISB, GMAC, UGC-DEB, exam bodies) over aggregator pages, which are often marketing content.
- Storage in Firebase (decided in intent capture, Q5) allows edits without redeploys; a named maintainer and a review cadence are still open.
- A domain expert reviews data before it goes live (intent capture, Q7).

## Assumptions & Open Questions

- Who maintains the data after launch and how often it is re-checked is undecided. [assumption]
- Whether a licensed dataset should be revisited later for coverage is undecided. [assumption]
