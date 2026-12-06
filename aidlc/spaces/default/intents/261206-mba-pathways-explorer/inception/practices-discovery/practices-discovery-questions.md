# Practices Discovery Questions

## Q1. [Developer] How does work reach the main branch?

Git history shows almost all commits pushed straight to `main`, with no pull requests.

- A. Keep pushing straight to `main`
- B. Use short-lived branches and pull requests for new work
- X. Other (please specify)

[Answer]: A. Keep pushing straight to `main`

## Q2. [Developer] Build a thin end-to-end slice first? A walking skeleton is a minimal version that runs the whole way through, built first to prove the pieces connect before the real features go in.

- A. No: the site already works end to end, so build the feature directly, data first
- B. Yes: prove the database read and rule with one record end to end first
- X. Other (please specify)

[Answer]: B. Yes: prove the database read and rule with one record end to end first

## Q3. [Quality] How should this feature be tested? The repo has no test tools today.

- A. Add a small test runner and test the data-handling logic after writing it (test-after), plus a manual check in the browser
- B. Write tests before the code (test-first) with a small test runner
- C. No automated tests; manual check in the browser only
- X. Other (please specify)

[Answer]: A. Add a small test runner and test the data-handling logic after writing it (test-after), plus a manual check in the browser

## Q4. [Operations] How should changes be released?

The site deploys to GitHub Pages on every push to `main`. Firestore rules are deployed by hand and are not covered by that pipeline.

- A. Keep this as is; deploy the new Firestore rule by hand before the site goes out
- B. Add a step to the pipeline that deploys Firestore rules
- X. Other (please specify)

[Answer]: A. Keep this as is; deploy the new Firestore rule by hand before the site goes out

## Q5. [Developer] Which code style should new code follow?

The repo uses ESLint (Next.js recommended rules), no formatter, and mixed quote and indent styles.

- A. Match the existing files and keep ESLint's Next.js rules; no new formatter
- B. Add Prettier and format only the new and changed files
- X. Other (please specify)

[Answer]: A. Match the existing files and keep ESLint's Next.js rules; no new formatter

## Consolidated Summary Confirmation

Does this all look correct before I generate the artifact?

- Looks correct
- Request changes

[Answer]: Looks correct
