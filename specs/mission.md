# PrioLens mission

Help B2B SaaS product managers decide which backlog ideas to pursue next and share those priorities with teammates working in Jira Cloud.

## First release

A product manager opens the Jira IDEA pool in PrioLens, enters Reach, Impact, Confidence and Effort (RICE), and reviews how those inputs produce an IDEA Value. The team can rank tickets by that value in both tools.

When a teammate edits IDEA Value in Jira, PrioLens automatically shows the change. A reviewer can trace who changed the priority, when, in which tool, and what the previous and new values were.

## Product principles

- Make priorities explainable. Show the inputs, calculated score and current IDEA Value together. Distinguish unscored ideas from ideas scored zero.
- Respect edits in both tools. A Jira field edit supplies a value alone. Preserve the original RICE inputs and make discrepancies visible.
- Show whether a change reached Jira. Surface pending changes, failures and conflicting edits so users know which priorities they can rely on.
- Keep an attributable history across users and tools. Distinguish user actions from automated synchronization.

## Scope beyond the first release

Add standalone MoSCoW prioritization, then allow teams to combine it with RICE. Keep the same IDEA Value field and audit history across methods. Additional project management integrations are outside the first release.

The [roadmap](roadmap.md) identifies decisions that need examples before implementation. The [technical foundation](tech-stack.md) defines where each responsibility belongs.