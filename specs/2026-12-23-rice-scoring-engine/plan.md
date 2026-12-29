# Phase 02 plan

## 1. Define the function boundary
- [x] Export a pure TypeScript calculation with scored, unscored and invalid results.
- [x] Validate each field without treating blanks as zero.

## 2. Calculate the score
- [x] Apply the [input contract](requirements.md) and convert percentages once.
- [x] Return raw RICE and the rounded IDEA Value using decimal arithmetic.

## 3. Verify the engine
- [x] Cover the eight reference examples and additional validation cases.
- [x] Compile and run the [merge checks](validation.md).
