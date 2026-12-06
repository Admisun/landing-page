# Evidence

## Inspected (read only; no builds or tests run)

- Git: `git log` (28 commits, 2026-06-13 to 2026-09-27), branches (`main`, `origin/main` only), tags (none), merge commits (0), authors (SWADHEEN1234 26, Ranjith kumar PS 1, Ranjithps123 1).
- CI/deploy: `.github/workflows/nextjs.yml` (secret values not read) and `package.json` scripts, including `deploy` (gh-pages).
- Firebase: `firebase.json` (firestore, storage, functions) and `firestore.rules`.
- Tooling config: `eslint.config.mjs`, `tsconfig.json`, `jsconfig.json`; no Prettier config.
- Test files: none in project code (search excluded `node_modules`).
- Codekb: code-quality-assessment.md and technology-stack.md.
- Not read, by instruction: `functions/.runtimeconfig.json`, `.env*`, `src/env.local`.

## Interview decisions

- Q1 (branching): A. Keep pushing straight to `main`.
- Q2 (walking skeleton): B. Prove the Firestore read and rule with one record end to end first.
- Q3 (testing): A. Add a small test runner and test data-handling logic after writing it (test-after), plus a manual browser check.
- Q4 (release): A. Keep the pipeline as is; deploy the new Firestore rule by hand before the site goes out.
- Q5 (code style): A. Match existing files and ESLint's Next.js rules; no new formatter.
- The summary confirmation was "Looks correct". No hard constraint was stated, so there are no Mandated or Forbidden rules.

## Unresolved uncertainty

- Whether GitHub branch protection, required reviews or PRs exist outside the repo; the repo shows no evidence of them.
- CI runs no tests or lint, so the new test runner will not gate deploys unless a step is added later.
- `next lint` is broken on Next 16, so the `lint` script fails and `eslint .` must be used.
- Whether `npm run deploy` (gh-pages) or the Actions workflow is the real publish path.
- Whether `next build` passes with `output: "export"` plus POST route handlers (codekb marks it unverified).
- Whether a staging environment exists for Firebase or the site.
- Firestore rules are untested and deployed by hand, so a rule/site ordering mistake is possible.
