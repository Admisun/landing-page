# Unit Test Instructions: Explore MBA Pathways

## Framework setup

- Vitest (dev dependency, added by plan step 2) with its default configuration; test files sit beside the code as `*.test.js`. The logic under test is pure JavaScript with relative imports, so no extra configuration is needed.
- The existing suite is empty, so nothing else must stay green.

## Run this build's tests

Run from the workspace root:

```
npx vitest run src/lib/mbaPathways.test.js
```

## Tests (Minimal strategy: one per requirement, happy path per component, about 14 total)

- `selectPublished`: published records only, fixed route order, duplicate route resolved by `order`, unknown route ignored, empty input gives an empty list. (FR2.1, FR2.7)
- `displayValue`: missing or blank value gives "Not available". (FR2.4)
- `isOutdated`: older than 12 months is outdated, within 12 months is not, missing or invalid date is outdated, future date is not. (FR2.5)
- `formatFee`: original currency plus approximate rupees with the conversion date; missing fee gives "Not available". (FR2.3)
- `safeUrl`: `https://` and `http://` pass, `javascript:` and malformed values are rejected. (NFR2)
- `buildStats`: routes covered, distinct institutions, most recent last-checked date; empty input gives no stats. (FR4.1, FR4.2)

## Manual browser check (UI is not covered by automated tests)

Done by the owner: open the page, press "Explore MBA Pathways", confirm placeholders, cards, "Not available" fields, the accuracy note, keyboard use (Tab, Escape), and that "Admission calculator" and "Talk to a consultant" work. Check at desktop and a phone-width window.

## Coverage targets

- No project-wide coverage floor applies under the express plan; the target is every function in `src/lib/mbaPathways.js` exercised by at least one happy-path test.

## Mocking and test data

- No network or Firestore in unit tests; records are small inline objects. Dates are passed in as an argument so tests do not depend on the current day.

## Walking-skeleton check (manual, after the build)

1. Deploy the rule: `firebase deploy --only firestore:rules` (project `admisun`).
2. Load the seed file with `node scripts/seed-mba-pathways.mjs` using credentials from the environment.
3. In the Firebase console set `published: true` on one record, reload the page and confirm that card appears.
