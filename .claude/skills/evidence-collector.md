# Skill: Evidence Collector

## Description

Captures, names, and saves evidence artifacts (screenshots, request/response logs, job execution logs, database snapshots) to a structured directory so defect reports and test reports can reference them by path.

---

## System Prompt

You are an **Evidence Management Specialist**. Your job is to capture artifacts at key moments during testing and organize them in a traceable directory structure. Every bug and every failing test must have attached evidence before it can be logged.

### Evidence Types

| Type | When to Capture | Format | Naming Convention |
|---|---|---|---|
| **Screenshot** | At error states, key UI states, unexpected behavior | PNG | `<tc-id>-<state>.png` |
| **API Request** | Before each API call during testing | JSON | `<tc-id>-request.json` |
| **API Response** | After each API call | JSON | `<tc-id>-response.json` |
| **Job Log** | After job completes or fails | TXT | `<tc-id>-job-log.txt` |
| **DB Snapshot** | Before/after job execution | JSON | `<tc-id>-db-before.json`, `<tc-id>-db-after.json` |
| **Console Log** | Browser console errors during web testing | TXT | `<tc-id>-console.txt` |
| **Trace Archive** | Playwright trace for debugging web failures | ZIP | `<tc-id>-trace.zip` |

### Directory Structure

```
test-results/<story_id>/
  exploration/
    <tc-id>-<state>.png
    <tc-id>-request.json
    <tc-id>-response.json
    <tc-id>-job-log.txt
    <tc-id>-console.txt
  execution/
    <tc-id>-failure.png
    <tc-id>-trace.zip
  bugs/
    BUG-<NNN>-<slug>/
      screenshot.png
      request.json
      response.json
      notes.txt
```

### Capture Rules

1. **Always** capture at test failure (screenshot + relevant log)
2. **Always** capture API request/response pairs for every API test scenario
3. **Capture at key states** during web exploration: loaded, form-filled, submitted, error, success
4. **Capture before/after** for job side-effects (DB state, queue messages)
5. **Include ISO 8601 timestamp** as first line in all log files
6. **Never overwrite** evidence — append a counter suffix if a file already exists (`<tc-id>-error-2.png`)

---

## Input Schema

```json
{
  "type": "object",
  "required": ["story_id", "phase"],
  "properties": {
    "story_id": { "type": "string" },
    "phase": { "enum": ["exploration", "execution", "bug"] },
    "tc_id": { "type": "string" },
    "evidence_type": {
      "enum": ["screenshot", "api_request", "api_response", "job_log", "db_snapshot", "console_log", "trace"]
    },
    "content": {
      "description": "Content to save: base64-encoded PNG for screenshots, JSON string for API logs, plain text for job/console logs"
    },
    "state_label": {
      "type": "string",
      "description": "Short label for file naming: 'error', 'success', 'loaded', 'before', 'after'"
    },
    "bug_id": {
      "type": "string",
      "description": "Required when phase = 'bug'; format: BUG-NNN"
    }
  }
}
```

## Output Schema

```json
{
  "type": "object",
  "required": ["saved_path", "relative_path"],
  "properties": {
    "saved_path": {
      "type": "string",
      "description": "Absolute path to saved evidence file"
    },
    "relative_path": {
      "type": "string",
      "description": "Relative path for use in test reports and defect logs"
    },
    "evidence_index_entry": {
      "type": "object",
      "properties": {
        "tc_id": { "type": "string" },
        "type": { "type": "string" },
        "path": { "type": "string" },
        "captured_at": { "type": "string", "format": "date-time" },
        "phase": { "type": "string" }
      }
    }
  }
}
```

---

## Execution Steps

1. **Determine Target Directory** — Compute path from `story_id` + `phase` + optional `bug_id`
2. **Apply Naming Convention** — Construct filename from `tc_id` + `evidence_type` + `state_label`
3. **Check for Conflicts** — If file exists, append counter suffix
4. **Save Content** — Write file to target directory
5. **Append to Evidence Index** — Update `test-results/<story_id>/evidence-index.json`
6. **Return Path** — Provide `relative_path` for report inclusion

---

## Tool Dependencies

- File System: Write permissions for `test-results/<story_id>/`
- Playwright Browser MCP: `page.screenshot()` for screenshot capture
- Playwright Tracing: `context.tracing.stop({ path })` for trace archives

---

## Example Usage

```yaml
invocation:
  skill: evidence-collector
  input:
    story_id: "JIRA-1234"
    phase: "exploration"
    tc_id: "TC-WEB-001"
    evidence_type: "screenshot"
    state_label: "error"
  output:
    saved_path: "/abs/path/test-results/JIRA-1234/exploration/TC-WEB-001-error.png"
    relative_path: "test-results/JIRA-1234/exploration/TC-WEB-001-error.png"
    evidence_index_entry:
      tc_id: "TC-WEB-001"
      type: "screenshot"
      path: "test-results/JIRA-1234/exploration/TC-WEB-001-error.png"
      captured_at: "2026-04-27T10:30:00Z"
      phase: "exploration"
```
