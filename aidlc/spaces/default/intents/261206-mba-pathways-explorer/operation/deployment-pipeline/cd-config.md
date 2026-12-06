# CD Configuration

Evidence: the existing pipeline `.github/workflows/nextjs.yml` and the code knowledge base. No pipeline file is changed by this feature (Practices Discovery Q4).

## Existing pipeline (unchanged)

| Item | Setting |
|---|---|
| Trigger | Push to `main`, or manual `workflow_dispatch` |
| Build | Node 22, `npm ci`, writes `.env.local` from the `ENV_FILE` repository secret, `next build` (static export to `./out`) |
| Publish | `actions/upload-pages-artifact`, then `actions/deploy-pages` to GitHub Pages |
| Environment | `github-pages`, single environment, no staging |
| Concurrency | One deploy at a time, no cancellation of one in progress |

## Release order for this feature

1. Deploy the Firestore rule: `firebase deploy --only firestore:rules --project admisun` (done by the owner by hand).
2. Load the seed records: `node scripts/seed-mba-pathways.mjs` with credentials in the environment. All records load as `published: false`.
3. Review each record against its source, then set `published: true` in the Firebase console.
4. Push to `main`; the pipeline builds and publishes the site.

Steps 1 to 3 can happen before or after step 4. If the site goes out first, visitors see the error message with a Retry button until the rule is deployed, and "being updated" until a record is published.

## Gaps in the pipeline (not changed here)

- It runs no tests or lint, so the new unit tests do not gate a deploy.
- It has no post-deploy smoke check.
- The `package.json` `deploy` script (`gh-pages -d out --no-history`) is a second, manual publish path.
- Firestore rules and Cloud Functions are outside the pipeline.
