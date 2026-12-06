# Build Instructions

Inputs: code-generation-plan.md, unit-test-instructions.md, code-summary.md.

## Install

```
npm ci
```

`vitest` is pinned to `^3.2.7` in `package.json`; the latest 5.x needs `@types/node` 22 or newer and the repo has 20.

## Environment

- `.env.local` with the seven `NEXT_PUBLIC_FIREBASE_*` values (the build reads them; never commit them). CI writes this file from a repository secret.
- The seed script (not part of the build) needs `GOOGLE_APPLICATION_CREDENTIALS` or `GOOGLE_SERVICE_ACCOUNT_JSON`.

## Build

```
npx next build
```

The site is a static export (`output: "export"`), so the build writes `out/`. The build also rewrites `next-env.d.ts`; it is a generated file and was restored here to its dev-mode form.

## Verify the build

- The command ends with the route table and exit code 0, with `/` listed as static.
- Run the unit tests: `npx vitest run src/lib/mbaPathways.test.js`.
- Run lint on the new files: `npx eslint src/lib/mbaPathways.js src/lib/firebase/pathways.js src/components/MbaPathwaysPanel.js src/components/ExploreFuture.js` (`npm run lint` does not work on Next 16).

## Troubleshooting

- `npm install -D vitest` peer-dependency error against `@types/node`: keep vitest at `^3.2.7`.
- The page shows "Pathway data could not be loaded" with "Missing or insufficient permissions": the `mba_pathways` rule is not deployed yet. Run `firebase deploy --only firestore:rules --project admisun`.
- The page shows "Pathway data is being updated": no record has `published: true` yet.
