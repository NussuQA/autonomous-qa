# Workflow: Autonomous QA Explorer

## Purpose

Executes structured exploratory testing across all detected application layers (web, API, job). Discovers stable selectors, validates endpoint behavior, captures evidence, and documents bugs found. This is the **exploration phase** of the QA pipeline.

**Phase in pipeline:** 2 of 5 — feeds into `autonomous-sdet-automated-test-generator`

---

## Trigger

Receives from `autonomous-qa-planner`:

```json
{
  "story_id": "<ID>",
  "classification_block": "<entry points, environment, detected types>",
  "test_plan": {
    "test_plan_file": "test-plans/<story_id>-test-plan.md",
    "tc_ids": ["TC-WEB-001", "TC-API-001", "..."]
  }
}
```

---

## Required Tools & Context

| Tool | Condition |
|---|---|
| Playwright Browser MCP | Always required for web exploration |
| HTTP client (curl / Playwright API) | Required when `detected_types` includes `api` |
| Database MCP or Queue MCP | Required when `detected_types` includes `job` or `integration` |
| File System (write) | Required for saving evidence to `test-results/<story_id>/exploration/` |

---

## Agent Chain

```
[Handoff from autonomous-qa-planner]
     │
     ▼
┌───────────────────────────┐
│       qa-explorer         │  Phase 1: Web Exploration
│  (Skill: exploratory-     │  Phase 2: API Exploration
│  tester, evidence-        │  Phase 3: Job Exploration
│  collector)               │  Phase 4: Catalog Assembly
└──────────┬────────────────┘
           │  Produces:
           │  • exploration_findings (per-TC pass/fail)
           │  • selector_catalog
           │  • endpoint_catalog
           │  • job_catalog
           │  • test-results/<story_id>/exploration/ (evidence)
           │
           ▼
     [Exit: Exploration complete]
     [Handoff → autonomous-sdet-automated-test-generator]
```

---

## Data Flow

### Input → qa-explorer

```json
{
  "story_id": "<ID>",
  "classification_block": {
    "detected_types": ["web", "api"],
    "entry_points": {
      "web": { "base_url": "...", "target_pages": [...] },
      "api": { "base_url": "...", "endpoints": [...] }
    },
    "environment": { "url": "...", "credentials_source": "..." }
  },
  "test_plan": {
    "test_plan_file": "test-plans/<story_id>-test-plan.md",
    "tc_ids": ["TC-WEB-001", "TC-API-001"]
  }
}
```

### qa-explorer → Generator Handoff

```json
{
  "story_id": "<ID>",
  "test_plan": "<passed through from input>",
  "exploration_findings": {
    "per_tc": [
      {
        "tc_id": "TC-WEB-001",
        "status": "pass | fail | blocked",
        "actual_behavior": "...",
        "bugs_found": []
      }
    ],
    "selector_catalog": { "element_name": "selector_string" },
    "endpoint_catalog": { "endpoint_name": { "path": "...", "method": "..." } },
    "job_catalog": { "job_name": { "trigger_command": "...", "side_effects": [...] } },
    "evidence_paths": ["test-results/<story_id>/exploration/..."]
  }
}
```

---

## Execution Rules

| Rule | Detail |
|---|---|
| **Explore ALL types** | Every detected application type must be explored before exit |
| **Evidence mandatory** | Every failed TC and every bug must have at least one evidence artifact |
| **No guessing** | Selectors and endpoints must be verified through direct inspection |
| **Bug reporting threshold** | Any deviation from expected behavior — even minor — must be documented |
| **Environment verification** | Confirm environment availability before beginning any exploration |

---

## Exit Condition

The explorer workflow is complete when:
- ✅ All TC IDs from the test plan have an `exploration_findings` entry (pass/fail/blocked)
- ✅ `selector_catalog` has entries for all interactive web elements
- ✅ `endpoint_catalog` has verified entries for all API endpoints in the plan
- ✅ `job_catalog` has trigger commands and side-effect details for all jobs
- ✅ All evidence files are saved to `test-results/<story_id>/exploration/`

---

## Error Handling

| Condition | Response |
|---|---|
| Environment unreachable | BLOCK: "ERROR: Cannot reach <URL>. Verify environment and credentials." |
| Jira endpoint not documented | WARN: "Endpoint not in spec. Recording discovered behavior as baseline." |
| No stable selector found | WARN: "No data-testid found for <element>. Using <fallback>. Flag for dev team." |
| Job trigger fails | BLOCK: "ERROR: Job <name> could not be triggered. Document blocker." |

---

## Artifacts Produced

| Location | Contents |
|---|---|
| `exploration_findings` (in-memory) | Per-TC status, actual behavior, bugs found |
| `selector_catalog` (in-memory) | Logical name → stable selector |
| `endpoint_catalog` (in-memory) | Logical name → path/method/auth/notes |
| `job_catalog` (in-memory) | Job name → trigger/duration/side-effects |
| `test-results/<story_id>/exploration/` | All screenshots, API logs, job logs |
| `test-results/<story_id>/evidence-index.json` | Index of all captured evidence |

---

## Example Usage

```
Workflow receives from autonomous-qa-planner:
  story_id: JIRA-1234
  classification_block: { detected_types: ["web", "api"], entry_points: { ... } }
  test_plan: { tc_ids: ["TC-WEB-001", ..., "TC-API-009"] }

Exploration executes:
  1. Navigates to https://staging.example.com/payments/TEST-PAYMENT-ID
  2. Locates refund button → captures selector: [data-testid='refund-button']
  3. Takes screenshot: test-results/JIRA-1234/exploration/TC-WEB-001-loaded.png
  4. Tests POST /v1/payments/{id}/refund → records: 200 success, 400 on missing body
  5. Documents: 1 bug found (BUG-001: refund button visible for pending payments)
  6. Hands off to: autonomous-sdet-automated-test-generator with all catalogs
```
