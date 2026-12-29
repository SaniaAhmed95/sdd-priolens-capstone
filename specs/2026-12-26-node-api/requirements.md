# Phase 03 requirements

The [mission](../mission.md) calls for consistent prioritization across PrioLens and Jira. The [technical foundation](../tech-stack.md) assigns authoritative calculations to a separate TypeScript API. This phase gives the future React client a way to check that the API responds locally.

## HTTP contract

Use Node's built-in HTTP server with no runtime dependencies. GET /health returns HTTP 200 with application/json and exactly `{"status":"ok"}`. Other methods on /health return 405 with Allow set to GET. Unknown paths return 404.

This endpoint reports process liveness only. It does not verify Jira or PostgreSQL connectivity. Scoring routes, authentication, persistence, sync and the browser client remain outside this phase.

## Local configuration

Bind to 127.0.0.1. Use port 3000 when PORT is absent. Accept decimal digits representing 1 through 65535 and reject invalid settings before listening.

From the repository root, run `npm --prefix api ci`, then `npm --prefix api run build` and `npm --prefix api start`. The default URL is http://127.0.0.1:3000/health.
