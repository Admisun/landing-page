# Team-Level Rules

> This team's affirmed practices and corrections. Loaded after `org.md` as
> strict-additive guidance.
> Populated by the practices-discovery affirmation gate. Edit at the gate,
> not directly.

## Way of Working

- **Integration branch**: main
- Work goes straight to `main`; we do not use short-lived branches or pull requests for new work.
- Observation: git history matches this. Only `main` and `origin/main` exist, with 28 commits, no merge commits and no tags. Commit messages are terse with no convention.
- Observation: no CODEOWNERS or PR template exists in the repo, and no review gate is enforced there.

## Walking Skeleton

- The team builds a thin end-to-end slice first: prove the Firestore read and its rule with one record, end to end, before the full feature goes in.
- Observation: the site is already a working end-to-end slice, so the skeleton is scoped to the new data path (Firestore document, rule, read, render), not the whole app.

## Testing Posture

- **Methodology**: test-after
- **Ordering**: Implement each testable layer, then write and run that layer's tests.
- **Methodology evidence**: Q3 answer A. The team chose test-after, plus a manual browser check. The repo has no test files and no runner (no jest, vitest, playwright or testing-library in `package.json`), so this is a decision rather than an existing habit.
- We add a small test runner for data-handling logic (for example, mapping documents to view models and filtering) and do a manual check in the browser for the UI.
- Observation: CI runs no tests, lint or type check; it only installs and runs `next build`.
- Observation: Firestore rules have no tests and `firebase.json` has no emulator config.

## Guard Policy

<!-- Affirmed by the team. Mode: strict, relaxed, or off. Strict here holds for every intent, whatever one person asks in chat; relaxed or off here applies to every intent whose policy came from its scope, unless project.md or the person sets another; changing this line changes it. A section under the retired Change Control heading, written by an earlier release, is still read. -->

## Deployment

- The site deploys to GitHub Pages on every push to `main` through `.github/workflows/nextjs.yml` (Node 22, `npm ci`, `next build`, upload `./out`, `actions/deploy-pages`).
- Firestore rules are deployed by hand, before the site goes out. We do not add a pipeline step for them (Q4 answer A).
- Observation: single environment with no staging and no manual approval beyond the `github-pages` environment. `workflow_dispatch` is also enabled.
- Observation: the site is a static export (`output: "export"`), and build secrets are written to `.env.local` from a repository secret at build time.
- Observation: `package.json` has a manual `deploy` script (`gh-pages -d out --no-history`), a second publish path.
- Observation: no documented rollback and no post-deploy smoke test. In practice, rollback is a revert commit on `main` or a workflow re-run.

## Code Style

- New code matches the existing files and follows ESLint's Next.js rules (`eslint-config-next/core-web-vitals`). We add no formatter (Q5 answer A).
- Observation: JavaScript with JSX and the App Router; `tsconfig.json` (`strict: false`, `allowJs`) and `jsconfig.json` both exist. Quote and indent styles vary between files.
- Observation: the `lint` script (`next lint --max-warnings 0`) does not work on Next 16; `eslint .` is the working form. Lint is not run in CI.
- Observation: components live in `src/components` with CSS modules; helpers and Firebase wrappers live in `src/lib`.
- Constraint from `AGENTS.md`: this Next.js version has breaking changes; read `node_modules/next/dist/docs/` before writing code.
## Forbidden

<!-- Team-specific forbidden patterns -->

## Mandated

<!-- Team-specific mandates -->

## Corrections

<!-- Self-learning loop appends here. -->
