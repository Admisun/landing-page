# Rollback Runbook

## Triggers

- The panel throws errors or breaks the Explore Your Future section for visitors.
- A published record shows a wrong figure.
- The chat widget stops opening after the widget change.

## Fastest fixes, by cause

| Cause | Action | Time to take effect |
|---|---|---|
| A record shows wrong data | In the Firebase console set `published: false` on that record, or correct the field | Immediate for new page loads |
| The panel is faulty | Revert the feature commit on `main` and push; the pipeline redeploys | One pipeline run |
| The site is faulty and the pipeline is slow | Re-run the previous successful workflow run from the Actions tab | One pipeline run |
| The rule is wrong | Restore the previous `firestore.rules` from git and run `firebase deploy --only firestore:rules --project admisun` | Immediate |

## Steps for a code rollback

1. `git revert <feature commit>` on `main` (the team pushes straight to `main`).
2. Push; the `Deploy Next.js site to Pages` workflow builds and publishes.
3. Reload the site and confirm the MBA tab shows its earlier content and the button does nothing, as before.

## Notes

- Reverting the rule is safe: with no `mba_pathways` rule, reads are simply denied and the panel shows its error state.
- Data in Firestore is left in place on a code rollback; unpublished records are invisible to visitors.
- `package-lock.json` changed by about 2,200 lines; revert it with the feature commit.

## Escalation and contacts

The project owner decides and executes rollbacks; no other contact is on record. [assumption]

## Assumptions & Open Questions

- No on-call or escalation contacts exist beyond the project owner. [assumption]
