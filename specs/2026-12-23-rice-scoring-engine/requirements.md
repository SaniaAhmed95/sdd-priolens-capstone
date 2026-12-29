# Phase 02 - RICE scoring engine

The [mission](../mission.md) requires an explicit distinction between zero and unscored. Follow the [technical foundation](../tech-stack.md) with a pure TypeScript function shared by the future API and browser preview.

Apply the [Phase 01 scoring rules](../2026-12-23-rice-scoring-rules/requirements.md) from branch phase-01/rice-scoring-rules. The relative link resolves after combining both branches. The engine can build and run independently.

Calculate Reach times Impact times Confidence percent divided by Effort in person-months. Use decimal.js to round once, half up to two places. Return field errors for invalid input and reject overflow. Sorting, display, storage and Jira synchronization are outside this phase.

## TypeScript interface

Call `calculateRice({ reach: 250, impact: 4, confidence: 80, effort: 3 })` with numbers. Convert nonblank numeric form strings before calling. Preserve blanks so they cannot become zero. Invalid fields take precedence over missing fields.

Only a `scored` result contains `rawRice` and `ideaValue`. An `unscored` result lists missing fields and an `invalid` result carries field errors. Format the numeric IDEA Value to two decimal places for display.

Run `npm test` to compile the project and run the [scoring tests](../../tests/rice.test.cjs).
