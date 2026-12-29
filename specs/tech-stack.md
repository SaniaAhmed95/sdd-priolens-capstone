# Technical foundation

This document describes the target architecture for the [mission](mission.md). The repository currently contains a TypeScript starter.

| Component | Technology | Responsibility |
| --- | --- | --- |
| Web app | React, Vite, TypeScript | Display the IDEA pool, collect scoring inputs, preview results and show sync status and history. |
| Separate API | Node.js, TypeScript | Authenticate users, enforce access, calculate scores, persist changes and coordinate Jira sync. |
| Database | PostgreSQL | Store issue mappings, scoring inputs, calculated scores, current IDEA Values, revisions, sync work and audit events. |
| Integration | Jira Cloud | Supply IDEA pool tickets and expose the mapped IDEA Value field to Jira users. |

## Data flow

1. The API reads the configured pool through a Jira adapter. Identify an issue by Jira site and issue ID. Display its human-readable key. Configure the field by ID and validate its type before writing.
2. Keep scoring in pure TypeScript functions. The API validates inputs and computes the authoritative result. A browser preview must agree with the saved result.
3. Save the revision, audit entry and pending outbound work in one PostgreSQL transaction. Send only the mapped field to Jira. Report success after confirmation and retain failures for retry.
4. Process inbound Jira changes automatically. Verify the event source and check the issue revision before applying updates. Recognize repeated deliveries and echoes of outbound writes. Preserve independent Jira edits even when a local write is pending.
5. Record the actor, source, issue, timestamp and before/after values for each logical change. Mark unavailable identities explicitly. Keep Jira credentials on the server and out of logs.

## Verification

Use unit tests for scoring examples, PostgreSQL integration tests for revisions and audit history, and adapter tests for retries, duplicate events and conflicts. Exercise both directions against a dedicated Jira Cloud test issue before release.

The API framework, database access library, authentication approach and Jira change delivery mechanism remain open. Choose them as the [roadmap](roadmap.md) reaches the relevant work.