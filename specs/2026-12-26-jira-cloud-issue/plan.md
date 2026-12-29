# Phase 05 plan

## 1. Standalone service
- [x] Branch from main and isolate the server-side adapter in jira/.
- [x] Validate the site, fixed issue key and custom field before sending credentials.

## 2. Read one issue
- [x] Request the summary and mapped field with schema. Distinguish a blank numeric field from a missing or incompatible field.
- [x] Serve read-only JSON and a separate live issue panel with retry and safe errors.

## 3. Validate
- [x] Compile and exercise mocked responses and local HTTP routes.
- [ ] When a test issue and credentials are available, run the [live check](validation.md).
