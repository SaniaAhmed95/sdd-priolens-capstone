# Phase 02 merge checks

From the repository root, install locked dependencies with npm ci on a fresh checkout. Run npm test. This compiles TypeScript and then runs the [Node tests](../../tests/rice.test.cjs) against the compiled entry point.

Merge when compilation succeeds and every test passes. Verify that 1.005 rounds to 1.01, 1.0049 rounds to 1.00, and zero remains a publishable score. Missing confidence and invalid effort must return no IDEA Value.

## Recorded result

Passed on the independent Phase 02 branch with Node 24.22.1 and installed dependencies. TypeScript compiled and 14 tests passed with zero failures. Coverage includes all eight reference examples, field validation, incomplete drafts with invalid fields and numeric overflow.

When reviewing alongside Phase 01, check the rules link in [requirements](requirements.md) in the combined tree.
