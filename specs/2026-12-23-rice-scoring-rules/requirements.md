# RICE scoring and IDEA Value

[Roadmap](../roadmap.md) phase 01 defines the calculation for a newly scored idea. Phase 10 governs subsequent manual Jira edits.

## Inputs

| Input | Accepted values | Meaning |
| --- | --- | --- |
| Reach | Whole number, 0 or greater | Estimated unique users affected in one quarter. Count each user once even if they use the feature repeatedly. Compare ideas over the same quarter. |
| Impact | 1, 2, 3, 4 or 5 | Expected benefit per affected user, from minimal (1) to very high (5). |
| Confidence | 0% through 100% inclusive | Enter 80 for 80%. Divide by 100 once before multiplying. |
| Effort | Positive person-months, including fractions | Total work across contributors. Two people working half a month each equal one person-month. |

## Calculation and ranking

1. Compute raw RICE = Reach × Impact × (Confidence / 100) ÷ Effort. Preserve precision through the calculation.
2. Round once to two decimal places, rounding exact halves up. Use that number as the calculated IDEA Value in PrioLens and Jira. There is no cap or normalization.
3. Sort current IDEA Values highest first. Equal rounded values share priority. Use ascending Jira issue key for stable display within a tie. Place ideas without a current value last.

For example, an idea reaching 250 users this quarter with Impact 4, Confidence 80% and Effort 3 person-months scores 250 × 4 × 0.8 ÷ 3 = 266.666…. Its IDEA Value is 266.67.

## Examples for Phase 02 tests

| Reach | Impact | Confidence (%) | Effort | Raw RICE | IDEA Value |
| --- | --- | --- | --- | --- | --- |
| 250 | 4 | 80 | 3 | 266.666… | 266.67 |
| 50 | 2 | 100 | 0.5 | 200 | 200.00 |
| 201 | 1 | 50 | 100 | 1.005 | 1.01 |
| 101 | 1 | 1 | 1 | 1.01 | 1.01 |
| 0 | 5 | 100 | 1 | 0 | 0.00 |
| 100 | 3 | 0 | 2 | 0 | 0.00 |
| 100 | 3 | missing | 2 | Unscored | None |
| 100 | 3 | 80 | 0 | Invalid | None |

The table follows display order for scored ideas. The third and fourth examples tie even though their raw scores differ.

## Incomplete and invalid edits

- A blank or absent input leaves the draft unscored. Never substitute zero for a missing input.
- Reject nonnumeric or nonfinite inputs and values outside the accepted ranges. Show a field-specific error, including for zero Effort.
- Neither case publishes a value or clears an existing Jira value. A complete valid score of zero can be published.

## Scope

The [mission](../mission.md) calls for explainable priorities. These rules give the browser and API a common calculation under the [technical foundation](../tech-stack.md). Implementation, persistence and Jira writes belong to later phases.
