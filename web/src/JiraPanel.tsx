import { useState } from "react";
import { RefreshCw } from "lucide-react";
import type { Issue } from "../../jira/src/issue";

export function JiraPanel() {
  const [issue, setIssue] = useState<Issue>();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  async function load() {
    setLoading(true);
    setError("");
    setIssue(undefined);
    try {
      const response = await fetch("/api/jira/issue", {
        cache: "no-store",
        signal: AbortSignal.timeout(10000),
      });
      const data = await response.json();
      if (
        response.ok &&
        typeof data?.key === "string" &&
        typeof data.title === "string" &&
        (data.ideaValue === null || Number.isFinite(data.ideaValue))
      ) {
        setIssue(data);
      } else if (typeof data?.error === "string") {
        setError(data.error);
      } else throw new Error();
    } catch {
      setError(
        "Jira reader unavailable. Start the local Jira service with npm --prefix jira start, then retry.",
      );
    } finally {
      setLoading(false);
    }
  }
  return (
    <section className="settings" aria-label="Jira Cloud issue">
      <h2>Jira Cloud · Read only</h2>
      <p>
        Read one configured issue without changing Jira or your sample ideas.
      </p>
      <div aria-live="polite" style={{ overflowWrap: "anywhere" }}>
        {error && <p role="alert">{error}</p>}
        {issue && (
          <>
            <strong>{issue.key}</strong>
            <h3>{issue.title}</h3>
            <p>
              IDEA Value <b>{issue.ideaValue ?? "Unscored"}</b> ·{" "}
              {issue.fieldId} · Numeric field verified
            </p>
          </>
        )}
      </div>
      <button className="primary" disabled={loading} onClick={load}>
        <RefreshCw />
        {loading
          ? "Reading Jira…"
          : issue
            ? "Refresh issue"
            : error
              ? "Retry"
              : "Read Jira issue"}
      </button>
    </section>
  );
}
