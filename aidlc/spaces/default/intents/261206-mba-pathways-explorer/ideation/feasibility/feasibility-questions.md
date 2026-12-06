# Feasibility Questions

## Q1. [Developer] How should the pathway data reach the page, given the site is a static export?

The project builds to static files (`output: "export"`), so pages cannot read the database on the server. Today Firestore rules only allow signed-in or anonymous-owner access to submissions, so pathway data would need a new, public read-only collection.

- A. Add a public read-only Firestore collection (for example `mba_pathways`), read from the browser; writes only by admin
- B. Bundle the data as a JSON file in the site, with Firestore as an optional override later
- C. Serve it through a Cloud Function API
- D. Not yet defined
- X. Other (please specify)

[Answer]: A. Add a public read-only Firestore collection (for example `mba_pathways`), read from the browser; writes only by admin

## Q2. [Operations] Who will edit the data after launch, and how?

- A. You or a teammate edit records directly in the Firebase console
- B. Build a small admin screen in the site for editing
- C. Claude loads the researched data with a seed script; later edits are done in the Firebase console
- D. Not yet defined
- X. Other (please specify)

[Answer]: A. You or a teammate edit records directly in the Firebase console

## Q3. [Product] How should we handle accuracy and legal risk for fees, placements and exam rules that change every year?

- A. Show a visible note on each card ("indicative, verify with the institution") plus source link and last-checked date
- B. Only show the source link and last-checked date
- C. No disclaimer
- D. Not yet defined
- X. Other (please specify)

[Answer]: A. Show a visible note on each card ("indicative, verify with the institution") plus source link and last-checked date

## Q4. [Product] What are the timeline and budget constraints?

- A. No fixed deadline; quality of data matters most
- B. Within about a week
- C. Within about a month
- D. Not yet defined
- X. Other (please specify)

[Answer]: A. No fixed deadline; quality of data matters most

## Q5. [Operations] Are there organizational blockers, such as a release freeze, a competing priority or a domain expert not yet available?

- A. None
- B. The domain expert/consultant is not yet identified or available
- C. A release freeze or competing priority exists (please describe)
- D. Not applicable
- X. Other (please specify)

[Answer]: A. None

## Consolidated Summary Confirmation

Does this all look correct before I generate the artifact?

- Looks correct
- Request changes

[Answer]: Looks correct
