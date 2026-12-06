# Deployment Strategy

## Strategy

Replace-in-place deploy of a static site on every push to `main`, as the pipeline does today. The change is additive and guarded by data: a pathway card appears only when its record has `published: true`, so the feature can be switched on or off per record without a deploy.

## Environment promotion

| Environment | Used for | Gate |
|---|---|---|
| Local (`npm run dev`) | Development and manual browser check | None |
| `github-pages` (production) | Live site | Push to `main`; no extra approval |

There is no staging. The manual browser check on the local dev server is the only pre-release check of the UI.

## Pre-release checklist (owner)

- [x] Rule `mba_pathways` deployed. Evidence (2026-12-06): after the owner deployed it, the local page stopped showing the permission error and showed "Pathway data is being updated".
- [x] Seed loaded with `node scripts/seed-mba-pathways.mjs --key=<key file>`: four records created, unpublished.
- [ ] Each record's figures and source links checked against the cited sources. NOT done: the owner published all four records on 2026-12-06 without a source-by-source review.
- [x] Records set to `published: true` (all four, at the owner's instruction on 2026-12-06), which also completed the walking-skeleton check on the data path.
- [ ] Browser check at desktop and phone width: open and close the panel, Tab and Escape, "Not available" fields, accuracy note and links, "Admission calculator" scroll, "Talk to a consultant" opens the chat. Partly done: the owner opened the panel locally (screenshot of the "being updated" state); the cards, keyboard use, phone width and chat were not reported on.
- [ ] `functions/.runtimeconfig.json` key rotated and the file untracked (separate from this feature).

## Smoke test after release

Open the live site, press "Explore MBA Pathways", and confirm either the published cards or, if none are published, the "being updated" message. A permission error means the rule is not deployed.

## Feature flags

None. Visibility is controlled by `published` on each record.
