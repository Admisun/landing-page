# Intent Capture Questions

## Sources

- [desc] Initial description: "implement explore MBA pathways option. need to research and add data to make the functionality effective"
- [scope] Workflow-selected scope: `feature`.

## Q1. [Product] What problem should "Explore MBA Pathways" solve for a visitor?

Today the "Explore MBA Pathways" button on the MBA tab of the Explore Your Future section does nothing, and its stats (140% ROI, 50+ colleges, 3 months placement time) are static text. We need to know which visitor problem matters most so the feature is built around it.

- A. Help a visitor discover which MBA programs/B-schools fit their profile (shortlisting)
- B. Help a visitor understand the routes into an MBA (exams, work experience, specialisations, full-time vs executive vs online)
- C. Help a visitor see career and ROI outcomes of different MBA routes (placements, salaries, fees)
- D. All of the above in one guided experience
- X. Other (please specify)

[Answer]: D. All of the above in one guided experience

## Q2. [Product] Who is the primary visitor?

- A. Final-year undergraduates planning an MBA straight after graduation
- B. Working professionals (2-8 years of experience) considering a full-time or executive MBA
- C. Both of the above, equally
- D. Not yet defined
- X. Other (please specify)

[Answer]: C. Both of the above, equally

## Q3. [Product] What should a visitor be able to do after clicking the button?

- A. See a static, curated list of MBA pathways (route cards with details), no inputs needed
- B. Answer a few questions (background, goals, budget) and get matched pathways
- C. Browse and filter a catalogue of pathways and colleges (by exam, specialisation, fees, location)
- D. Not yet defined
- X. Other (please specify)

[Answer]: A. See a static, curated list of MBA pathways (route cards with details), no inputs needed

## Q4. [Product] Which MBA pathways must the first version cover?

Select all that apply.

- A. Indian full-time MBA/PGDM (CAT, XAT, GMAT and similar entry exams)
- B. Executive / working-professional MBA
- C. Online and distance MBA
- D. Study-abroad MBA
- X. Other (please specify)

[Answer]: A, B, C, D

## Q5. [Data] Where should the researched data come from, and how should it be stored?

The feature needs real data (programs, entrance exams, fees, placements) gathered from public sources such as official college and exam sites. Static data files in the project are the simplest; a database is more flexible but adds setup.

- A. Researched by Claude from public web sources and saved as static data files in the project, with a source and "last checked" date on each record
- B. Researched as above but stored in the existing Firebase database so it can be edited without a deploy
- C. Provided by the team (you supply the data or a spreadsheet); Claude only builds the feature
- D. Not yet defined
- X. Other (please specify)

[Answer]: B. Researched as above but stored in the existing Firebase database so it can be edited without a deploy

## Q6. [Product] How will we know the feature is working?

- A. Visitors click through to pathway details (engagement with the button/feature)
- B. Visitors who use it go on to start the admission calculator or contact a consultant
- C. Data coverage and accuracy (every listed pathway has sourced, recent data)
- D. Not yet defined
- X. Other (please specify)

[Answer]: A. Visitors click through to pathway details (engagement with the button/feature)

## Q7. [Product] Who decides scope and signs off on the data?

- A. Only you (the project owner)
- B. You plus a domain expert or admissions consultant who reviews the data
- C. Not yet identified
- X. Other (please specify)

[Answer]: B. You plus a domain expert or admissions consultant who reviews the data

## Q8. [Product] What should this first version leave out?

- A. Personalised AI recommendations (chat or scoring) beyond simple matching
- B. Pathways for other tabs (Engineering, Medical, Study Abroad, and so on)
- C. User accounts, saved shortlists and application tracking
- D. None, nothing is excluded
- X. Other (please specify)

[Answer]: A. Personalised AI recommendations (chat or scoring) beyond simple matching

## Consolidated Summary Confirmation

Does this all look correct before I generate the artifact?

- Looks correct
- Request changes

[Answer]: Looks correct

## Assumption Confirmation

Assumptions recorded in the artifacts:

- Numeric targets for the engagement metric (for example a click-through rate) were not defined. [assumption]
- The domain expert who reviews the data is still to be named, so the expert-review requirement has no assigned person yet. [assumption]
- Influencers beyond the named reviewer, and the reporting cadence, were not asked about and are marked unknown. [assumption]

- A. Accept assumptions
- B. Convert to follow-up questions

[Answer]: A. Accept assumptions

## Q9. [Product] How should "guided shortlisting" fit with static cards that take no input?

Earlier you chose static, input-free pathway cards (Q3) but also wanted shortlisting help (Q1), and excluded AI recommendations "beyond simple matching" (Q8). These pull in different directions.

- A. Narrow the goal: curated cards that compare the four routes; no profile-based shortlisting in this version
- B. Keep cards static, plus one simple choice (undergraduate vs. working professional) that highlights the best-fit routes; this is what "simple matching" means
- C. Not yet defined
- X. Other (please specify)

[Answer]: A. Narrow the goal: curated cards that compare the four routes; no profile-based shortlisting in this version

## Q10. [Product] What should count as success, given the cards already show their details?

Select all that apply.

- A. Visitors expand a card or click through to a source or institution link
- B. Visitors click from a card to the admission calculator or consultant
- C. Every listed pathway has a sourced record checked within the last 12 months
- D. Not yet defined
- X. Other (please specify)

[Answer]: A, B, C

## Q11. [Product] What is the visitor's pain today, and why is this being done now?

Select all that apply.

- A. The "Explore MBA Pathways" button currently does nothing
- B. The card stats (140% ROI, 50+ colleges, 3 months placement) are placeholder text with no source
- C. Visitors cannot easily compare the four routes in one place
- D. Not yet defined
- X. Other (please specify)

[Answer]: A

## Q12. [Product] What should happen to the existing MBA card stats (140% ROI, 50+ colleges, 3 months placement time)?

- A. Replace them with sourced figures from the researched data
- B. Remove them
- C. Keep them until the researched data is ready
- D. Not yet defined
- X. Other (please specify)

[Answer]: A. Replace them with sourced figures from the researched data

## Q13. [Data] What makes the data acceptable to publish, and how is stale data handled?

- A. The domain expert's review is required before any record goes live; records are re-checked every 12 months
- B. The domain expert's review is required before launch only; re-checks happen when someone notices a change
- C. Not yet defined
- X. Other (please specify)

[Answer]: A. The domain expert's review is required before any record goes live; records are re-checked every 12 months

## Q14. [Product] How does the study-abroad MBA pathway relate to the existing Study Abroad tab?

- A. The MBA study-abroad card summarises the route and links to the Study Abroad tab
- B. The MBA study-abroad card is self-contained and independent of that tab
- C. Leave study-abroad MBA out of this version
- D. Not yet defined
- X. Other (please specify)

[Answer]: A. The MBA study-abroad card summarises the route and links to the Study Abroad tab

## Q15. [Product] Who is the data reviewer and who maintains the data after launch?

- A. You review and maintain it yourself for now; the domain expert is still to be named
- B. A named domain expert reviews it and you maintain it
- C. Not yet identified
- X. Other (please specify)

[Answer]: A. You review and maintain it yourself for now; the domain expert is still to be named
