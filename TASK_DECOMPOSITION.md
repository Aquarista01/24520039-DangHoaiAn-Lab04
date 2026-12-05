# Homework 1 work breakdown

| Stage | Deliverable | Evidence |
| --- | --- | --- |
| Contract | A category and an optional photoId in the URL select the collection and lightbox. Back, Forward, Escape and a copied URL must represent the same selection. A dismissed lightbox restores keyboard focus. An unknown photo produces a recoverable message. | `CONTRACT.md` |
| Failing check | Domain test imports the proposed module before implementation | First homework commit on this branch |
| Implementation | Select photos and record provenance. Implement URL parsing and history, gallery and collection notes routes, native dialog and focus restoration. Measure the production build in Chrome. | `homework/` |
| Verification | Unit and inherited regression tests, production build, keyboard or pointer browser flows, narrow viewport and axe checks | `checks/browser.mjs` and `AI_FAILURE_AUDIT.md` |
