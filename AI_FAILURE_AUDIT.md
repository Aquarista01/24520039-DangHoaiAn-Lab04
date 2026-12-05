# AI failure audit · Field Index

Codex generated the homework implementation, tests and documentation. The checks below were executed against the branch in the local development environment.

### Red test and runner setup

The initial test invocation tried to import Vitest from a worktree before installing its local dependencies. After installation, the Windows sandbox also rejected a rename in the default temporary directory. Pointing TEMP and TMP to a directory under the local node_modules allowed Vitest to reach the intended failure: it could not resolve the proposed domain module. The checked-in domain test predates that implementation.

Running three full regression suites at once produced timeouts in inherited exercise tests. Final verification runs each branch separately with two workers. No assertions or timeout thresholds were relaxed.

### Accessible names

The first axe run reported `label-content-name-mismatch` on all four photograph buttons. An explicit `aria-label` omitted the visible category. Removing that override lets the image description, category and title supply the name. The browser check now opens a plate by its accessible name and checks focus after Escape.

### Performance and image review

The first client-only build scored 99 in the default mobile Lighthouse performance audit. Preloading the first photograph improved largest contentful paint, but the score stayed at 99. The build now renders the two public routes to HTML from the same React components, inlines the small stylesheet and hydrates the matching URL. The measured result is in [the Lighthouse summary](checks/lighthouse-result.json).

Reviewing the source photographs exposed an inaccurate description of the Falcon 9. It is standing on the pad in the photograph. The description now identifies the towers and the floodlit rocket. Reviewing the desktop preview also exposed a cropped portrait, so the thumbnail is aligned to the top.

### Architecture and verification boundary

Filters and the open plate are derived from the address bar. Native modal behavior makes other page controls inert. Browser checks cover the filter, a copied URL, Forward, reload, keyboard dismissal and restored focus, a missing photo, the notes route and reflow at 320 CSS pixels. The axe scans and keyboard exercises cover those states. An independent assistive-technology evaluation is outside the recorded evidence.

The final gallery build scored 99 for performance while another test suite was running and 100 in the isolated repeat. Both runs scored 100 for accessibility. The linked JSON records the isolated run and its timing metrics.
