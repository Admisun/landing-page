# Test Results

Run on 2026-12-06 from the workspace root.

## Build

| Command | Result |
|---|---|
| `npx next build` | Success. Compiled, TypeScript finished, 15 static pages generated. `/` is static; `/api/*` routes are listed as server-rendered. |

## Unit tests

| Command | Result |
|---|---|
| `npx vitest run src/lib/mbaPathways.test.js` | 1 file, 26 tests, 26 passed, 0 failed, 0 skipped |
| `npm test` (`vitest run`) | Same file, 26 passed (it is the only test file in the repo) |

Each function in `src/lib/mbaPathways.js` is exercised by at least one happy-path test, with edge cases (missing field, invalid date, future date, duplicate route, unknown route, unsafe URL, no published records).

## Lint

| Command | Result |
|---|---|
| `npx eslint` on the four new or changed source files | 0 errors, 1 warning (`@next/next/no-img-element` on the existing `<img>` in `ExploreFuture.js`, not new) |

## Local run

The dev server started at `http://localhost:3001` and served the page with status 200. Opening the panel showed "Pathway data could not be loaded" with a Firebase permission error. This is expected: the `mba_pathways` rule is not deployed to the live database yet.

## Coverage

No coverage figure was produced; no project-wide coverage floor applies under the express plan.

## Not run

- No browser check of keyboard use, focus, layout at desktop and phone widths, or the chat opening from a card.
- The seed script, the Firestore rule deployment and a real Firestore read.
- The 2-second load target (NFR1).
- No component tests exist; automated tests cover the pure logic only.
- Browser behavior has therefore not been tested in a real browser engine, a DOM emulator or Node.

## Target Verification Matrix

See build-and-test-summary.md.
