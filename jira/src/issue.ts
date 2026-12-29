export class IssueError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message);
  }
}

export type Issue = {
  key: string;
  title: string;
  fieldId: string;
  ideaValue: number | null;
};

type Config = Record<string, string | undefined>;

function mappingError(field: string): never {
  throw new IssueError(
    422,
    "Check " +
      field +
      ". IDEA Value must be a visible numeric custom field on this issue.",
  );
}

export async function readIssue(
  env: Config,
  request: typeof fetch = fetch,
): Promise<Issue> {
  const site = env.JIRA_SITE?.trim();
  const email = env.JIRA_EMAIL?.trim();
  const token = env.JIRA_API_TOKEN?.trim();
  const key = env.JIRA_ISSUE_KEY?.trim().toUpperCase();
  const id = env.JIRA_FIELD_ID?.trim();
  if (!site || !email || !token || !key || !id) {
    throw new IssueError(
      503,
      "Jira is not configured. Set the five values in jira/.env and restart the Jira service.",
    );
  }
  if (!/^https:\/\/[a-z0-9][a-z0-9-]*\.atlassian\.net\/?$/i.test(site)) {
    throw new IssueError(
      503,
      "Use your HTTPS Jira Cloud site URL in JIRA_SITE.",
    );
  }
  if (
    !/^[A-Z][A-Z0-9_]*-[1-9]\d*$/.test(key) ||
    !/^(customfield_)?[1-9]\d*$/.test(id)
  ) {
    throw new IssueError(
      503,
      "Check JIRA_ISSUE_KEY and JIRA_FIELD_ID. Use a key like IDEA-101 and a field like customfield_12345.",
    );
  }
  const fieldId = id.startsWith("customfield_") ? id : "customfield_" + id;
  const url = new URL("/rest/api/3/issue/" + key, site);
  url.searchParams.set("fields", "summary," + fieldId);
  url.searchParams.set("expand", "schema");
  const signal = AbortSignal.timeout(8000);
  try {
    const response = await request(url, {
      method: "GET",
      redirect: "error",
      signal,
      headers: {
        Accept: "application/json",
        Authorization:
          "Basic " + Buffer.from(email + ":" + token).toString("base64"),
      },
    });
    if (!response.ok) {
      const messages: Record<number, string> = {
        401: "Check the Jira account email and API token.",
        403: "Check the Jira account's Browse Projects and issue access permissions.",
        404: "Check the configured issue key and visibility in Jira.",
        429: "Jira rate limit reached. Wait before retrying.",
      };
      throw new IssueError(
        response.status === 429 ? 429 : 502,
        messages[response.status] ??
          "Jira could not return the issue. Try again later.",
      );
    }
    const data = await response.json();
    if (
      typeof data?.key !== "string" ||
      !data.key ||
      typeof data.fields?.summary !== "string"
    ) {
      throw new IssueError(502, "Jira returned an incomplete issue.");
    }
    const value = data.fields[fieldId];
    if (
      data.schema?.[fieldId]?.type !== "number" ||
      (value !== null && !Number.isFinite(value))
    ) {
      mappingError(fieldId);
    }
    return {
      key: data.key,
      title: data.fields.summary,
      fieldId,
      ideaValue: value,
    };
  } catch (error) {
    if (error instanceof IssueError) throw error;
    if (
      signal.aborted ||
      (error instanceof Error && error.name === "TimeoutError")
    ) {
      throw new IssueError(504, "Jira timed out. Retry the connection.");
    }
    throw new IssueError(
      502,
      "Unable to read Jira. Check connectivity and site configuration.",
    );
  }
}
