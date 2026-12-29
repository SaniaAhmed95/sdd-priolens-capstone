const { test } = require("node:test");
const assert = require("node:assert/strict");
const { once } = require("node:events");
const { readIssue } = require("../dist/issue.js");
const { createJiraServer } = require("../dist/server.js");
const env = {
  JIRA_SITE: "https://example.atlassian.net",
  JIRA_EMAIL: "test@example.invalid",
  JIRA_API_TOKEN: "fake-secret",
  JIRA_ISSUE_KEY: "IDEA-101",
  JIRA_FIELD_ID: "12345",
};
const id = "customfield_12345";
const fixture = (v, type = "number") => ({
  key: "IDEA-101",
  fields: { summary: "<script>test</script>", [id]: v },
  schema: { [id]: { type } },
  private: "hidden",
});
for (const value of [null, 0, 266.67])
  test("fixed Jira GET and numeric mapping " + value, async () => {
    const result = await readIssue(env, async (url, options) => {
      assert.equal(
        url.href,
        "https://example.atlassian.net/rest/api/3/issue/IDEA-101?fields=summary%2Ccustomfield_12345&expand=schema",
      );
      assert.equal(options.method, "GET");
      assert.equal(options.redirect, "error");
      assert.equal(
        options.headers.Authorization,
        "Basic " +
          Buffer.from(env.JIRA_EMAIL + ":" + env.JIRA_API_TOKEN).toString(
            "base64",
          ),
      );
      return Response.json(fixture(value));
    });
    assert.deepEqual(result, {
      key: "IDEA-101",
      title: "<script>test</script>",
      ideaValue: value,
      fieldId: id,
    });
  });
test("reject missing, conflicting or nonnumeric field metadata and values", async () => {
  for (const data of [
    fixture(null, "string"),
    fixture("8"),
    fixture(undefined),
    { ...fixture(2), schema: {} },
  ])
    await assert.rejects(
      readIssue({ ...env, JIRA_FIELD_ID: id }, async () => Response.json(data)),
      { status: 422 },
    );
});
test("bad configuration never sends a request", async () => {
  let sent = false;
  for (const patch of [
    { JIRA_SITE: "https://example.atlassian.net.bad.test" },
    { JIRA_ISSUE_KEY: "../search" },
    { JIRA_FIELD_ID: "summary" },
    { JIRA_API_TOKEN: "" },
  ])
    await assert.rejects(
      readIssue({ ...env, ...patch }, async () => {
        sent = true;
      }),
      { status: 503 },
    );
  assert.equal(sent, false);
});
test("upstream failures never expose response bodies or secrets", async () => {
  for (const code of [401, 403, 404, 429, 500])
    await assert.rejects(
      readIssue(env, async () => new Response("fake-secret", { status: code })),
      (error) =>
        error.status === (code === 429 ? 429 : 502) &&
        !error.message.includes("fake-secret"),
    );
  await assert.rejects(
    readIssue(env, async () => {
      throw new DOMException("fake-secret", "TimeoutError");
    }),
    { status: 504 },
  );
  await assert.rejects(
    readIssue(env, async () => new Response("not JSON")),
    { status: 502 },
  );
});
async function start(t, load) {
  const server = createJiraServer(load).listen(0, "127.0.0.1");
  await once(server, "listening");
  t.after(() => new Promise((resolve) => server.close(resolve)));
  return "http://127.0.0.1:" + server.address().port + "/jira/";
}
test("read-only JSON endpoint and escaped panel", async (t) => {
  let calls = 0;
  const base = await start(t, () => {
    calls++;
    return readIssue(env, async () => Response.json(fixture(null)));
  });
  assert.equal((await fetch(base + "issue", { method: "POST" })).status, 405);
  assert.equal((await fetch(base + "other")).status, 404);
  assert.equal(calls, 0);
  const res = await fetch(base + "issue?key=OTHER-1");
  assert.equal(res.headers.get("cache-control"), "no-store");
  assert.equal((await res.json()).key, "IDEA-101");
  const html = await (await fetch(base)).text();
  assert.match(html, /Unscored/);
  assert.match(html, /&lt;script&gt;/);
  assert.doesNotMatch(html, /<script>|fake-secret|hidden/);
});
test("unconfigured service shows a recoverable error", async (t) => {
  const base = await start(t, () => readIssue({}));
  assert.equal((await fetch(base + "issue")).status, 503);
  assert.match(await (await fetch(base)).text(), /Retry/);
});

const { verify } = require("../verify-live.cjs");
test("live check verifies both views with zero, blank and decimal fixtures", async () => {
  for (const value of [null, 0, 266.67]) {
    let calls = 0;
    await verify(env, async (url, options) => {
      assert.equal(options.method, "GET");
      calls++;
      return Response.json(fixture(value));
    });
    assert.equal(calls, 2);
  }
});
test("live check detects changes without printing issue values", async () => {
  let value = 0;
  await assert.rejects(verify(env, async () => Response.json(fixture(value++))), /views differ/);
});
test("missing configuration prevents external requests", async () => {
  let calls = 0;
  await assert.rejects(verify({}, async () => calls++), /Missing configuration/);
  assert.equal(calls, 0);
});
