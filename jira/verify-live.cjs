const { once } = require("node:events");
const { readIssue, IssueError } = require("./dist/issue.js");
const { createJiraServer } = require("./dist/server.js");

async function verify(env, request = fetch) {
  const missing = [
    "JIRA_SITE", "JIRA_EMAIL", "JIRA_API_TOKEN", "JIRA_ISSUE_KEY", "JIRA_FIELD_ID",
  ].filter((name) => !env[name]?.trim());
  if (missing.length) throw new Error("Missing configuration: " + missing.join(", "));

  const field = "customfield_" + env.JIRA_FIELD_ID.trim().replace(/^customfield_/, "");
  const responses = [];
  let failure;
  const server = createJiraServer(async () => {
    try {
      return await readIssue(env, async (url, options) => {
        if (options.method !== "GET") throw new Error("Unexpected write");
        const response = await request(url, options);
        if (response.ok) responses.push(await response.clone().json());
        return response;
      });
    } catch (error) {
      failure = error;
      throw error;
    }
  });
  server.listen(0, "127.0.0.1");
  try {
    await once(server, "listening");
    const base = "http://127.0.0.1:" + server.address().port + "/jira/";
    async function get(path) {
      const res = await fetch(base + path, { redirect: "error" });
      if (!res.ok) throw failure ?? new Error("Local route failed");
      return res;
    }
    const html = await (await get("")).text();
    const issue = await (await get("issue")).json();
    const same = responses.length === 2 && responses.every((raw) =>
      raw.key === env.JIRA_ISSUE_KEY.trim().toUpperCase() &&
      raw.key === issue.key && raw.fields.summary === issue.title &&
      issue.fieldId === field && raw.schema[field]?.type === "number" &&
      raw.fields[field] === issue.ideaValue
    );
    const title = html.match(/<h1>([^<]*)<\/h1>/)?.[1]
      .replaceAll("&quot;", '"').replaceAll("&gt;", ">")
      .replaceAll("&lt;", "<").replaceAll("&amp;", "&");
    const value = issue.ideaValue ?? "Unscored";
    if (!same || title !== issue.title || !html.includes("<small>" + issue.key + " ") ||
        !html.includes("<strong>" + value + "</strong>") || !html.includes("<p>" + field + " ")) {
      throw new Error("Jira and local views differ. Check the issue key, mapping and concurrent edits.");
    }
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
}

module.exports = { verify };
if (require.main === module) {
  verify(process.env).then(
    () => console.log("Verified two Jira GETs, numeric schema, panel and JSON. No writes."),
    (error) => {
      const safe = error instanceof IssueError || /^(Missing configuration:|Jira and local views differ)/.test(error.message);
      console.error(safe ? error.message : "Jira verification failed. Check the local service and connection.");
      process.exitCode = 1;
    }
  );
}
