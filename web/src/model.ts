import { calculateRice } from "../../src/rice.ts";
export const labels = ["Reach", "Impact", "Confidence", "Effort"];
export type Idea = {
  key: string;
  title: string;
  area: string;
  inputs: string[];
};
export function preview(inputs: string[]) {
  const [reach, impact, confidence, effort] = inputs.map((input) =>
    input.trim() === "" ? undefined : Number(input),
  );
  return calculateRice({ reach, impact, confidence, effort });
}
export function score(inputs: string[]) {
  if (inputs.length !== 4) return null;
  const result = preview(inputs);
  return result.status === "scored" ? result.ideaValue : null;
}

// Persist only source fields. Recompute ranks and values on every load.
export function ideaFields({ key, title, area, inputs }: Idea): Idea {
  return { key, title, area, inputs };
}
export function restoreIdeas(raw: string | null): Idea[] {
  if (!raw) return sample;
  try {
    const rows: unknown = JSON.parse(raw);
    if (
      !Array.isArray(rows) ||
      !rows.length ||
      !rows.every(
        (row) =>
          typeof row?.key === "string" &&
          typeof row.title === "string" &&
          typeof row.area === "string" &&
          Array.isArray(row.inputs) &&
          row.inputs.length === 4 &&
          row.inputs.every((v: unknown) => typeof v === "string"),
      ) ||
      new Set(rows.map((row) => row.key)).size !== rows.length
    )
      return sample;
    return rows.map(ideaFields);
  } catch {
    return sample;
  }
}
export function ranked(ideas: Idea[]) {
  return ideas
    .map((idea) => ({ ...idea, value: score(idea.inputs) }))
    .sort(
      (a, b) => (b.value ?? -1) - (a.value ?? -1) || a.key.localeCompare(b.key),
    )
    .map((idea, index, rows) => ({
      ...idea,
      rank:
        idea.value === null
          ? null
          : rows.findIndex((row) => row.value === idea.value) + 1,
    }));
}
export function matches(
  idea: Idea,
  query: string,
  area: string,
  status: string,
) {
  return (
    (idea.title + " " + idea.key)
      .toLowerCase()
      .includes(query.trim().toLowerCase()) &&
    (!area || idea.area === area) &&
    (!status ||
      status === (score(idea.inputs) === null ? "Unscored" : "Scored"))
  );
}
export async function checkHealth() {
  try {
    const res = await fetch("/api/health", {
      signal: AbortSignal.timeout(3500),
      cache: "no-store",
    });
    return res.status === 200 && (await res.json()).status === "ok";
  } catch {
    return false;
  }
}
export const sample: Idea[] = [
  ["Bulk customer imports", "Integrations", 250, 4, 80, 3],
  ["Single sign-on with SAML", "Security", 150, 4, 80, 2],
  ["Custom dashboard widgets", "Analytics", 120, 3, 100, 2],
  ["Scheduled PDF reports", "Analytics", 100, 3, 75, 1.5],
  ["Slack notifications", "Integrations", 80, 3, 90, 2],
  ["Role-based access controls", "Security", 60, 4, 80, 2],
  ["Guided workspace setup", "Experience", 100, 2, 90, 2.5],
  ["Keyboard shortcuts", "Experience", 90, 1, 80, 1.5],
  ["Shareable report links", "Analytics", 40, 2, 90, 2],
  ["Webhook delivery logs", "Integrations"],
  ["Session timeout controls", "Security"],
  ["Personalized home view", "Experience"],
].map(([title, area, ...values], i) => ({
  title: String(title),
  area: String(area),
  key: "IDEA-" + (101 + i),
  inputs: values.length ? values.map(String) : ["", "", "", ""],
}));
