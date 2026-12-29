# Phase 04 validation

Merge when the frontend builds, the automated checks pass, and the sample workspace renders on desktop and mobile through an API outage and recovery.

## Results on 2026-12-26

- `npm --prefix web run build` passed TypeScript checking and Vite production bundling.
- `npm --prefix web test` passed five tests covering rounding, invalid and missing values, ties, combined filtering and health failure and recovery.
- Desktop at 1366 × 880 showed the offline dashboard with 12 ideas, nine scored and three unscored. IDEA-101 ranked first at 266.67.
- After starting the separate Phase 03 server, the 390 × 844 settings view showed API Online without a page reload. Browser checks used the IDE viewport.

For a repeat check, load the dashboard without the API, start the standalone API and wait up to 15 seconds for the next check. Verify that the browser reports Online and sample edits remain available.

## Integrated workspace verification

- TypeScript checking and the Vite production build passed. After a memory limit interrupted the first run, all 28 tests passed together with Node 24 in one process using `node --test --test-isolation=none tests/rice.test.cjs api/tests/api.test.cjs web/tests/model.test.mjs` against compiled engine and API outputs.
- Eight frontend tests include stale rank removal, rescoring, malformed storage recovery, raw and rounded scores and field validation.
- The 1366 × 880 dashboard showed API Online and IDEA-101 first. Its 390 × 844 editor showed RICE 266.666667 and IDEA Value 266.67.
