# AI failure audit · Review Desk

Codex generated the homework implementation, tests and documentation. The checks below were executed against the branch in the local development environment.

### Red test and runner setup

The initial test invocation tried to import Vitest from a worktree before installing its local dependencies. After installation, the Windows sandbox also rejected a rename in the default temporary directory. Pointing TEMP and TMP to a directory under the local node_modules allowed Vitest to reach the intended failure: it could not resolve the proposed domain module. The checked-in domain test predates that implementation.

Running three full regression suites at once saturated the test host. Final verification runs each branch separately with two workers.

### Database and timing review

The filing rule belongs on the server. The first implementation declared the compound uniqueness index after compiling its Mongoose model. During review the index declaration was moved onto the schema before model compilation, and startup waits for index initialization. Refresh and a repeated POST both returned the same receipt.

The browser requests a fresh server timestamp when the document becomes visible. The display is recalculated from the absolute deadline each tick, so missed intervals are never added to an accumulator. A real MongoDB 7.0.24 verification fixture set a test case deadline in the past. A new, otherwise valid submission received HTTP 410. The shared validator also returned HTTP 400 for an unsupported ground and short statement.

### Verification boundary

Browser checks cover both dossier routes, an unknown player, context-field errors, a persisted receipt, narrow reflow and a visibility event that contacts the time endpoint. The local clock offset estimates network travel time using the request midpoint. Exact network latency is not measurable by this client.
