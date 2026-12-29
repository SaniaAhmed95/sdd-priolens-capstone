import Decimal from "decimal.js";

// Keep intermediate decimal precision independent of application-wide settings.
const Score = Decimal.clone({ precision: 80, rounding: Decimal.ROUND_HALF_UP });

const rules = {
  reach: { valid: (n: number) => Number.isInteger(n) && n >= 0, message: "Enter a nonnegative whole user count." },
  impact: { valid: (n: number) => Number.isInteger(n) && n >= 1 && n <= 5, message: "Choose an integer from 1 to 5." },
  confidence: { valid: (n: number) => n >= 0 && n <= 100, message: "Enter a percentage from 0 to 100." },
  effort: { valid: (n: number) => n > 0, message: "Enter a positive number of person-months." },
};

type Field = keyof typeof rules;
export type RiceDraft = Partial<Record<Field, unknown>>;
export type RiceResult =
  | { status: "invalid"; errors: Partial<Record<Field, string>> }
  | { status: "unscored"; missing: Field[] }
  | { status: "scored"; rawRice: number; ideaValue: number };

export function calculateRice(draft: RiceDraft): RiceResult {
  const errors: Partial<Record<Field, string>> = {};
  const missing: Field[] = [];
  const values: Record<Field, number> = { reach: 0, impact: 0, confidence: 0, effort: 0 };

  for (const field of Object.keys(rules) as Field[]) {
    const input = draft[field];
    if (input == null || (typeof input === "string" && input.trim() === "")) {
      missing.push(field);
    } else if (typeof input !== "number" || !Number.isFinite(input) || !rules[field].valid(input)) {
      errors[field] = rules[field].message;
    } else {
      values[field] = Math.abs(input); // Normalize negative zero.
    }
  }

  if (Object.keys(errors).length) return { status: "invalid", errors };
  if (missing.length) return { status: "unscored", missing };

  const { reach, impact, confidence, effort } = values;
  const raw = new Score(reach).times(impact).times(confidence).div(100).div(effort);
  const rawRice = raw.toNumber();
  if (!Number.isFinite(rawRice)) {
    return { status: "invalid", errors: { effort: "Score exceeds numeric range. Check effort and reach." } };
  }
  return { status: "scored", rawRice, ideaValue: raw.toDecimalPlaces(2).toNumber() };
}
