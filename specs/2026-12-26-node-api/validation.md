# Phase 03 validation

Merge when the TypeScript build succeeds and the [automated tests](../../api/tests/api.test.cjs) pass. From a clean checkout, run these commands from the repository root.

```sh
npm --prefix api ci
npm --prefix api test
```

The test script builds the API first. The route tests use a temporary loopback server. A separate test launches the compiled entry point with PORT set, checks its reported address, requests /health over loopback and stops the process.

## Recorded results on 2026-12-26

Node.js 24.22.1 and TypeScript 6.0.3. Build passed. All six tests passed with zero failures or skips.

| Check | Result |
| --- | --- |
| GET /health returns 200 and the specified JSON content type and body | Passed |
| Unknown route returns 404 | Passed |
| POST /health returns 405 and advertises GET | Passed |
| Default and configured ports including both bounds | Passed |
| Invalid port settings rejected | Passed |
| Compiled API serves GET /health on the configured port | Passed |

Validation covers the independent API branch. The Phase 02 suite lives on its own branch. No manual smoke test was performed.
