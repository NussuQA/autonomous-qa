# Workflow: Autonomous SDET — Test Healer

## Purpose

Executes the full generated automation suite, diagnoses failures, applies self-healing (up to 2 attempts per test), verifies stability, and produces a final test result set. This is the **execution and healing phase** of the QA pipeline.

**Phase in pipeline:** 4 of 5 — feeds into `autonomous-qa-reporter`

---

## Trigger

Receives from `autonomous-sdet-automated-test-generator`:

```json
{
  "story_id": "<ID>",
  "script_files": [
    { "path": "automation-tests/web/...", "application_type": "web", "tc_ids_covered": [...] }
  ],
  "tc_ids": ["TC-WEB-001", "TC-API-001", "..."],
  "coverage_report": { "covered_tc_ids": [...], "missing_tc_ids": [] }
}
```

---

## Required Tools & Context

| Tool | Purpose |
|---|---|
| Node.js + Playwright Test CLI | `npx playwright test` for script execution |
| Playwright Browser MCP | DOM inspection for web selector healing |
| File System (read/write) | Read scripts; write healed versions |

---

## Agent Chain

```
[Handoff from autonomous-sdet-automated-test-generator]
     │
     ▼
┌───────────────────────────┐
│      test-executor        │  Phase 1: Initial execution (all types)
│  (Skill: test-healer)     │  Phase 2: Failure triage (categorize)
│                           │  Phase 3: Self-healing loop (max 2 attempts)
│                           │  Phase 4: Stability verification (full re-run)
│                           │  Phase 5: Product defect classification
└──────────┬────────────────┘
           │  Produces:
           │  • initial_results (pass/fail before healing)
           │  • healing_log (per-test: category → fix → outcome)
           │  • final_results (pass/healed/unresolvable counts)
           │  • test-results/<story_id>/execution/ (failure evidence)
           │
           ▼
     [Exit: Execution and healing complete]
     [Handoff → autonomous-qa-reporter]
```

---

## Data Flow

### Input → test-executor

```json
{
  "story_id": "<ID>",
  "script_files": [
    { "path": "automation-tests/web/refund/refund.spec.ts", "application_type": "web" }
  ],
  "tc_ids": ["TC-WEB-001", "TC-API-001"]
}
```

### test-executor → Reporter Handoff

```json
{
  "story_id": "<ID>",
  "initial_results": {
    "total": 15,
    "passed": 12,
    "failed": 3
  },
  "healing_log": [
    {
      "tc_id": "TC-WEB-001",
      "failure_category": "selector_broken",
      "failure_reason": "data-testid changed from 'refund-button' to 'trigger-refund-btn'",
      "fix_applied": "Updated selector in RefundPage.ts",
      "outcome": "healed",
      "attempts": 1
    }
  ],
  "final_results": {
    "total": 15,
    "passed": 14,
    "healed": 2,
    "unresolvable": 1
  },
  "product_defects": [
    {
      "tc_id": "TC-API-005",
      "description": "API returns 500 on valid refund request when payment is in review state",
      "evidence": "test-results/JIRA-1234/execution/TC-API-005-failure.png"
    }
  ]
}
```

---

## Self-Healing Protocol

```
FOR EACH failing_test:
  attempt = 1
  WHILE attempt <= 2:
    categorize failure (selector / timing / auth / schema / environment / job)
    apply primary fix (attempt 1) or fallback fix (attempt 2)
    npx playwright test <file> --grep "<TC-ID>"
    IF pass → outcome = "healed" → BREAK
    attempt++

  IF still failing:
    outcome = "unresolvable"
    classify as test defect OR product defect
    document evidence + root cause

AFTER all individual healing:
  run full suite (all types)
  verify healed tests still pass in context
```

---

## Execution Order

1. **Web** — `npx playwright test automation-tests/web/<feature>/ --reporter=json`
2. **API** — `npx playwright test automation-tests/api/<feature>/ --reporter=json`
3. **Job** — `npx playwright test automation-tests/job/<feature>/ --reporter=json`
4. **Integration** — `npx playwright test automation-tests/integration/<feature>/ --reporter=json`
5. **Full suite** — Final stability run after all healing

Each type runs independently — failures in one type do not block another.

---

## Healing Constraints

| Constraint | Detail |
|---|---|
| **Max 2 attempts** | After 2 failed healing attempts, mark UNRESOLVABLE |
| **No intent weakening** | Do not change assertions to pass if product behavior is wrong |
| **Minimal fix** | Change only the broken mechanic, not the test structure |
| **Re-run required** | Every fix must be verified by running the specific test |

---

## Exit Condition

The healer workflow is complete when:
- ✅ Every TC from `tc_ids` has an execution result (pass / healed / unresolvable)
- ✅ No TC is missing from the results
- ✅ Full suite final run is complete
- ✅ All unresolvable failures are classified (test defect vs. product defect)
- ✅ Evidence captured for all failures

---

## Error Handling

| Condition | Response |
|---|---|
| Playwright not installed | EXIT: "ERROR: Run `npm install` or verify Playwright installation." |
| Environment unreachable | BLOCK this type; continue others; document as blocker |
| Script has TypeScript errors | Fix compilation errors before running |
| All tests fail for a type | WARN: Likely an environment or configuration issue — document |

---

## Artifacts Produced

| Location | Contents |
|---|---|
| `initial_results` (in-memory) | Pass/fail counts before healing |
| `healing_log` (in-memory) | Per-test fix history |
| `final_results` (in-memory) | Final pass/healed/unresolvable counts |
| `product_defects` (in-memory) | Bugs found in product (not test code) |
| `test-results/<story_id>/execution/` | Failure screenshots and Playwright traces |
| Healed script files | Updated `automation-tests/` scripts |

---

## Example Usage

```
Workflow receives from autonomous-sdet-automated-test-generator:
  story_id: JIRA-1234
  script_files: [web/refund.spec.ts, api/refund.spec.ts]
  tc_ids: 15 total

Execution:
  Initial run: 15 total, 12 passed, 3 failed
  Healing:
    TC-WEB-001: selector broken → updated data-testid → healed (attempt 1)
    TC-WEB-003: timing issue → added waitForLoadState → healed (attempt 1)
    TC-API-005: 500 from server → 2 attempts, still failing → UNRESOLVABLE
                classified as: product defect (server error on valid payload)
  Final run: 15 total, 14 passed, 1 unresolvable
  Hands off to: autonomous-qa-reporter
```
