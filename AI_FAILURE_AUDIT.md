# AI failure audit · First Impressions

Codex generated the homework implementation, tests and documentation. The checks below were executed against the branch in the local development environment.

### Red test and runner setup

The initial test invocation tried to import Vitest from a worktree before installing its local dependencies. After installation, the Windows sandbox also rejected a rename in the default temporary directory. Pointing TEMP and TMP to a directory under the local node_modules allowed Vitest to reach the intended failure: it could not resolve the proposed domain module. The checked-in domain test predates that implementation.

Running three full regression suites at once produced timeouts in inherited exercise tests. Final verification runs each branch separately with two workers. No assertions or timeout thresholds were relaxed.

### Concurrency and input review

The ordered list and score derive from the persisted swipe stack. The revision is a monotonically increasing write guard, including after undo. Two concurrent writes using the same revision produced one HTTP 201 and one HTTP 409, and the history grew by one record. The browser check reloads the deck between decisions and verifies that the end-of-deck state can be undone.

During review, the gesture surface allowed native vertical panning. That could cancel an upward touch swipe before the pointer-up handler. The card now reserves single-pointer movement for the deck and permits pinch zoom. A Chrome touch-emulation check sends an upward contact gesture and verifies the next profile and undo. The page remains scrollable outside the card.

### Verification boundary

Chrome exercised real HTTP requests and a local MongoDB 7.0.24 process. Tests cover keyboard arrows and Backspace, mouse drags, touch, buttons, refresh and stale revisions. Physical phone gestures and multi-user account authentication are outside the scope of this anonymous classroom deck.
