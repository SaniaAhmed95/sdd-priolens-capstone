# Implementation roadmap

Work in order. Each row is a small phase with an observable finish condition. Prove the [mission](mission.md) on one Jira Cloud issue before expanding to a backlog. Follow the [technical foundation](tech-stack.md).

To verify Phases 01 through 05, run `npm ci`, `npm --prefix api ci`, `npm --prefix web ci` and `npm --prefix jira ci` from the repository root, then `npm run test:all`. Run `npm --prefix web run build` to check the frontend production build.

## 1. Score one Jira idea end to end

| Phase | Work | Done when |
| --- | --- | --- |
| 01 | [Define RICE units and IDEA Value mapping](2026-12-23-rice-scoring-rules/requirements.md) (complete). | Worked examples cover Reach period, Impact scale, Confidence as a fraction, Effort units, rounding, ranking direction, missing inputs and zero Effort. |
| 02 | [Implement RICE](2026-12-23-rice-scoring-engine/plan.md) (complete). | Tests verify Reach × Impact × Confidence ÷ Effort and the agreed mapping to IDEA Value. |
| 03 | [Start the separate Node API](2026-12-26-node-api/plan.md) (complete). | A health request succeeds locally. |
| 04 | [Build the React and Vite prototype](2026-12-26-react-vite-frontend/plan.md) (complete). | The sample dashboard supports scoring, ranking, filters, settings and live API health. |
| 05 | [Connect a Jira Cloud test issue](2026-12-26-jira-cloud-issue/plan.md) (live check pending). | The API reads its key, title and mapped field and verifies field compatibility. |
| 06 | Add a single-issue scoring form. | Entering the worked example displays the expected score and IDEA Value. |
| 07 | Identify the editor. | A signed-in test user can save scores and an unauthorized request is rejected. |
| 08 | Persist one score in PostgreSQL. | Reloading restores inputs, result, editor history and pending sync work. |
| 09 | Publish the value. | Jira shows the saved value and PrioLens shows confirmation. |
| 10 | Define manual edit behavior. | Examples specify what happens on a Jira edit, a cleared field, a later rescore and concurrent edits. |
| 11 | Receive a Jira edit automatically. | PrioLens shows the revised value and source, retains RICE inputs and records the change once. |

## 2. Prepare the RICE release

| Phase | Work | Done when |
| --- | --- | --- |
| 12 | Configure the IDEA pool and field. | A user can validate a Jira selection and sees an actionable error for invalid mappings. |
| 13 | Load the backlog. | All matching issues appear once across pages, including unscored ideas. |
| 14 | Rank the backlog. | Scoring a second idea puts both in the agreed order and leaves unscored ideas identifiable. |
| 15 | Show audit history. | A reviewer can trace edits by two users across both tools with timestamps and old and new values. |
| 16 | Handle duplicate and echoed changes. | Replaying an event produces no extra edit or outbound loop. |
| 17 | Recover failed writes. | A failed sync is visible and retrying it safely restores agreement. |
| 18 | Resolve concurrent edits. | Two overlapping edits follow the agreed policy and both remain traceable. |
| 19 | Verify release readiness. | Two users reproduce the scoring, ranking, Jira edit and recovery flows in a test project. |

## 3. Expand prioritization methods

| Phase | Work | Done when |
| --- | --- | --- |
| 20 | Specify MoSCoW mapping. | Examples assign an IDEA Value to Must, Should, Could and Won't Have. |
| 21 | Enable standalone MoSCoW. | A team can select the method, score an idea and verify sync and history. |
| 22 | Specify combined scoring. | Worked cases settle scales, weighting, ties and missing inputs. |
| 23 | Enable combined scoring. | Users can explain each contribution and verify the final value in both tools. |
| 24 | Verify method changes. | Switching methods preserves historical inputs and makes any recalculation explicit. |
