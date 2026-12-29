# Read one Jira Cloud issue

The [mission](../mission.md) calls for explainable priorities. This step verifies that the [technical foundation](../tech-stack.md) can read an existing IDEA Value. It does not publish scores, modify the sample workspace or prove write access.

## Local configuration

Use Node 24. From the project root run `npm --prefix jira ci` and `npm --prefix jira run build`. Copy `jira/.env.example` to `jira/.env` locally. Keep secrets out of chat, source control, browser code and logs.

| Variable | Expected value |
| --- | --- |
| JIRA_SITE | HTTPS site origin such as https://example.atlassian.net |
| JIRA_EMAIL | Account email with permission to view the test issue |
| JIRA_API_TOKEN | Local test account token for site-based Basic authentication |
| JIRA_ISSUE_KEY | One test issue key such as IDEA-101 |
| JIRA_FIELD_ID | Numeric custom field ID such as 12345 or customfield_12345 |

Start or restart with `npm --prefix jira start`. Open http://127.0.0.1:3001/jira/ or request GET /jira/issue on the same service. Refresh performs one read. Browser parameters cannot select a site, issue or field.

Use the [Jira Cloud issue API](https://developer.atlassian.com/cloud/jira/platform/rest/v3/api-group-issues/#api-rest-api-3-issue-issueidorkey-get) with [Basic authentication](https://developer.atlassian.com/cloud/jira/platform/basic-auth-for-rest-apis/) for this local prototype. Tokens requiring a scoped gateway URL are outside this configuration. Use a separate authorization design before multi-user deployment.

Return only key, title, fieldId and ideaValue. Require the numeric schema even for null. Display null as Unscored and preserve zero. Reject missing fields, incompatible types, malformed responses and redirects. Keep the service on loopback.

## Integrated UI

On integration/phases-01-05, run the Jira service alongside the Phase 04 frontend. Use Settings > Read Jira issue. Vite proxies GET /api/jira/issue to the loopback Jira service. The header API indicator tracks the Phase 03 health endpoint independently.
