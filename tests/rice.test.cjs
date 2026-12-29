const test = require("node:test");
const assert = require("node:assert/strict");
const { calculateRice } = require("../dist");

const base = { reach: 100, impact: 3, confidence: 80, effort: 2 };

for (const [reach, impact, confidence, effort, rawRice, ideaValue] of [
  [250, 4, 80, 3, 800 / 3, 266.67],
  [50, 2, 100, 0.5, 200, 200],
  [201, 1, 50, 100, 1.005, 1.01],
  [101, 1, 1, 1, 1.01, 1.01],
  [0, 5, 100, 1, 0, 0],
  [100, 3, 0, 2, 0, 0],
  [1, 1, 10.049, 0.1, 1.0049, 1],
]) {
  test(`RICE ${reach}, ${impact}, ${confidence}%, ${effort} gives ${ideaValue}`, () => {
    assert.deepEqual(calculateRice({ reach, impact, confidence, effort }),
      { status: "scored", rawRice, ideaValue });
  });
}

test("missing confidence leaves the idea unscored", () => {
  assert.deepEqual(calculateRice({ reach: 100, impact: 3, effort: 2 }),
    { status: "unscored", missing: ["confidence"] });
});

for (const [field, invalid] of Object.entries({
  reach: [-1, 1.2], impact: [0, 6, 1.5], confidence: [-1, 100.1], effort: [0, -1],
})) {
  test(`${field} distinguishes blank from invalid`, () => {
    for (const value of [undefined, null, "", "  "]) {
      assert.deepEqual(calculateRice({ ...base, [field]: value }),
        { status: "unscored", missing: [field] });
    }
    for (const value of [...invalid, NaN, Infinity, -Infinity, false, "oops", "1"]) {
      const result = calculateRice({ ...base, [field]: value });
      assert.equal(result.status, "invalid");
      assert.ok(result.errors[field]);
      assert.ok(!("ideaValue" in result));
    }
  });
}

test("invalid fields remain visible in incomplete drafts", () => {
  const result = calculateRice({ reach: -1, effort: 0 });
  assert.deepEqual(Object.keys(result.errors).sort(), ["effort", "reach"]);
});

test("overflow cannot be published", () => {
  assert.equal(calculateRice({ ...base, effort: Number.MIN_VALUE }).status, "invalid");
});
