# Homework 2 work breakdown

| Stage | Deliverable | Evidence |
| --- | --- | --- |
| Contract | A browser owns one anonymous deck session. Right means like (+10), left means pass (−5) and up means skip (−5). The latest committed swipe can be undone. An expected revision guards parallel writes. A refresh reloads the same ordered history. | `CONTRACT.md` |
| Failing check | Domain test imports the proposed module before implementation | First homework commit on this branch |
| Implementation | Specify deck, actions and reversal. Implement conditional MongoDB writes and ordered profiles. Integrate pointer, keyboard and button input, retry and reload. Verify against a real MongoDB process. | `homework/` and `server/` |
| Verification | Unit and inherited regression tests, production build, keyboard or pointer browser flows, narrow viewport and axe checks | `checks/browser.mjs` and `AI_FAILURE_AUDIT.md` |
