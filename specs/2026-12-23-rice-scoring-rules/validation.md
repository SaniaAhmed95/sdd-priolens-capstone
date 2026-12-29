# Phase 01 merge checks

Merge when all eight examples match and the document checks pass. No application build is needed for this branch.

1. Recalculate the first six [examples](requirements.md) using decimal arithmetic. Divide confidence by 100 and round only the final score half up. Verified 266.67, 200.00, 1.01, 1.01, 0.00 and 0.00 in order. The 1.005 case ties with 1.01.
2. Inspect the last two rows. Verified that missing confidence is unscored and zero effort is invalid. Neither publishes a value.
3. Check that all four units and ranges, descending order, issue-key tie ordering and unscored placement are explicit. Verify local Markdown links and the roadmap entry. Passed.
