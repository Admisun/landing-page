# Cross-Unit Traceability

Output of `aidlc engine sensor-traceability --stage build-and-test` for requirements.md. Express has no Units, so every row is stage-level.

**Verdict: FAIL, one uncovered requirement (NFR1).**

| ID | Covered | Built in |
|---|---|---|
| FR1.1 | Yes | src/components/ExploreFuture.js |
| FR1.2 | Yes | src/components/MbaPathwaysPanel.js |
| FR1.3 | Yes | src/components/ExploreFuture.js |
| FR2.1 | Yes | src/lib/mbaPathways.js |
| FR2.2 | Yes | src/components/MbaPathwaysPanel.js |
| FR2.3 | Yes | src/lib/mbaPathways.js |
| FR2.4 | Yes | src/lib/mbaPathways.js |
| FR2.5 | Yes | src/lib/mbaPathways.js |
| FR2.6 | Yes | src/components/MbaPathwaysPanel.js |
| FR2.7 | Yes | src/lib/mbaPathways.js |
| FR3.1 | Yes | src/lib/firebase/pathways.js |
| FR3.2 | Yes | src/components/MbaPathwaysPanel.js |
| FR3.3 | Yes | src/components/MbaPathwaysPanel.js |
| FR3.4 | Yes | src/components/MbaPathwaysPanel.js |
| FR4.1 | Yes | src/lib/mbaPathways.js |
| FR4.2 | Yes | src/components/ExploreFuture.js |
| FR5.1 | Yes | src/components/MbaPathwaysPanel.js |
| FR5.2 | Yes | src/components/ChatWidget.js |
| FR5.3 | Yes | src/components/MbaPathwaysPanel.js |
| FR6.1 | Yes | data/mba-pathways.seed.json |
| FR6.2 | Yes (not applicable to code) | Owner process: the owner sets `published` in the Firebase console; the seed loads every record unpublished |
| FR6.3 | Yes | data/mba-pathways.seed.json |
| NFR1 | **No** | Deferred by Code Generation: needs a browser run to measure |
| NFR2 | Yes | firestore.rules |
| NFR3 | Yes | src/components/MbaPathwaysPanel.js (not browser-tested) |
| NFR4 | Yes | src/components/MbaPathwaysPanel.module.css (not browser-tested) |
| NFR5 | Yes | src/lib/mbaPathways.test.js |
| NFR6 | Yes | src/lib/firebase/pathways.js |

## Finding for the approval gate

NFR1 is uncovered: there is no timing capture to show cards appear within 2 seconds for 95% of opens. NFR3 and NFR4 are built but were not checked in a real browser.
