# Phase 04 requirements

Follow the [mission](../mission.md) and [technical foundation](../tech-stack.md). Bring the prioritization workflow forward using an explicitly labeled sample workspace. The standalone Phase 04 branch remains independent. The integration branch imports the Phase 02 scoring function directly.

From the project root with Node 24, run `npm ci` and `npm --prefix web ci`, then `npm run dev`. Open http://localhost:5173. The frontend works without a backend. For live status, run `npm --prefix api ci`, `npm --prefix api run build` and `npm --prefix api start` in a second terminal. Vite proxies /api/health to 127.0.0.1:3000/health. Set API_PORT before launching Vite to override the target port.

- Show total, scored and unscored counts. Search by title or key and combine product area and status filters.
- Add or edit ideas, preview Reach × Impact × Confidence / 100 ÷ Effort, round half up to two decimals, and rank highest first. Ties share rank. Keep unscored ideas last and separate from zero.
- Save sample edits in browser storage. Settings explain the method and connection and allow a confirmed reset.
- Show API availability with periodic checks and manual retry. An outage must leave sample data usable.

The browser calculation is a prototype preview. Display RICE to six decimal places at most and round IDEA Value once in the shared engine. Store source fields only and recompute scores and ranks on reload. Jira access, remote writes, user accounts and database persistence remain future work.
