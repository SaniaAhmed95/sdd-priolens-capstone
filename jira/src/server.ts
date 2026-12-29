import { createServer } from "node:http";
import { IssueError, readIssue, type Issue } from "./issue.js";

function escapeHtml(text: string) {
  return text
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function panel(issue: Issue | undefined, error: string) {
  return `<!doctype html><html lang="en"><head><meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <title>PrioLens · Jira Cloud</title>
  <style>
  *{box-sizing:border-box}body{margin:0;background:#f6f8fa;color:#192838;font:15px/1.55 system-ui}
  main{max-width:620px;margin:5vh auto;padding:24px}article{background:white;border:1px solid #dee5ea;padding:24px;border-radius:16px;overflow-wrap:anywhere}
  small,a{font-weight:650;color:#08796e}h1{font-size:24px;line-height:1.3}p{color:#526072}
  strong{font-size:24px;display:block}a{display:inline-block;padding:10px 18px;background:#08796e;color:white;border-radius:9px;text-decoration:none}
  </style></head><body><main><small>PrioLens / Jira Cloud</small><article>
  ${
    issue
      ? `<small>${escapeHtml(issue.key)} · Read only</small><h1>${escapeHtml(issue.title)}</h1>
  IDEA Value<strong>${issue.ideaValue === null ? "Unscored" : issue.ideaValue.toString()}</strong>
  <p>${escapeHtml(issue.fieldId)} · Numeric field verified</p>`
      : `<h1>Jira issue unavailable</h1><p role="alert">${escapeHtml(error)}</p>`
  }
  <a href="/jira/">${issue ? "Refresh issue" : "Retry"}</a></article></main></body></html>`;
}

export function createJiraServer(
  load: () => Promise<Issue> = () => readIssue(process.env),
) {
  return createServer(async (req, res) => {
    const path = req.url?.split("?", 1)[0];
    res.setHeader("Cache-Control", "no-store");
    res.setHeader(
      "Content-Security-Policy",
      "default-src 'none'; style-src 'unsafe-inline'; frame-ancestors 'none'",
    );
    res.setHeader("Content-Type", "application/json; charset=utf-8");
    if (
      !/^(127\.0\.0\.1|localhost)(:\d+)?$/i.test(req.headers.host ?? "") ||
      req.headers["sec-fetch-site"] === "cross-site"
    ) {
      res.writeHead(403).end();
      return;
    }
    if (path !== "/jira/" && path !== "/jira/issue") {
      res.writeHead(404).end();
      return;
    }
    if (req.method !== "GET") {
      res.writeHead(405, { Allow: "GET" }).end();
      return;
    }
    let issue: Issue | undefined;
    let error = "";
    try {
      issue = await load();
    } catch (e) {
      res.statusCode = e instanceof IssueError ? e.status : 502;
      error = e instanceof IssueError ? e.message : "Jira issue unavailable.";
    }
    if (path === "/jira/") {
      res.setHeader("Content-Type", "text/html; charset=utf-8");
      res.end(panel(issue, error));
    } else res.end(JSON.stringify(issue ?? { error }));
  });
}

if (require.main === module) {
  createJiraServer().listen(3001, "127.0.0.1", () =>
    console.log("Jira panel http://127.0.0.1:3001/jira/"),
  );
}
