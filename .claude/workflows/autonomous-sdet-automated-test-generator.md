# Workflow: Autonomous SDET — Automated Test Generator

## Purpose

Generates Playwright TypeScript automation scripts for every test case in the test plan, using exploration findings (selectors, endpoint behaviors, job identifiers). Verifies 100% TC coverage before handoff. This is the **automation generation phase** of the QA pipeline.

**Phase in pipeline:** 3 of 5 — feeds into `autonomous-sdet-test-healer`

---

## Trigger

Receives from `autonomous-qa-explorer`:

```json
{
  "story_id": "<ID>",
  "test_plan": {
    "test_plan_file": "test-plans/<story_id>-test-plan.md",
    "tc_ids": ["TC-WEB-001", "TC-API-001", "..."]
  },
  "exploration_findings": {
    "selector_catalog": { ... },
    "endpoint_catalog": { ... },
    "job_catalog": { ... },
    "evidence_paths": [...]
  }
}
```

---

## Required Tools & Context

| Tool | Purpose |
|---|---|
| File System (read/write) | Read test plan; write scripts to `automation-tests/` |
| TypeScript compiler | Validate generated scripts have no type errors |

---

## Agent Chain

```
[Handoff from autonomous-qa-explorer]
     │
     ▼
┌───────────────────────────┐
│      sdet-generator       │  Phase 1: Read plan + load catalogs
│  (Skill: script-          │  Phase 2: Generate web scripts + POM
│  generator)               │  Phase 3: Generate API scripts + fixtures
│                           │  Phase 4: Generate job scripts + helpers
│                           │  Phase 5: Generate integration scripts
│                           │  Phase 6: Create shared helpers
│                           │  Phase 7: Verify 100% TC coverage
└──────────┬────────────────┘
           │  Produces:
           │  • automation-tests/web/<feature>/*.spec.ts
           │  • automation-tests/web/<feature>/pages/*.ts
           │  • automation-tests/api/<feature>/*.spec.ts
           │  • automation-tests/job/<feature>/*.spec.ts
           │  • automation-tests/integration/<feature>/*.spec.ts
           │  • automation-tests/shared/helpers/*.ts
           │  • test-plans/<story_id>-coverage-report.json
           │
           ▼
     [Coverage gate: missing_tc_ids must be empty]
           │
           ▼
     [Exit: Generation complete]
     [Handoff → autonomous-sdet-test-healer]
```

---

## Data Flow

### Input → sdet-generator

```json
{
  "story_id": "<ID>",
  "test_plan": {
    "test_plan_file": "test-plans/<story_id>-test-plan.md",
    "tc_ids": ["TC-WEB-001", "TC-WEB-002", "TC-API-001"]
  },
  "exploration_findings": {
    "selector_catalog": {
      "refund_button": "[data-testid='refund-button']"
    },
    "endpoint_catalog": {
      "refund": { "path": "/v1/payments/{id}/refund", "method": "POST" }
    },
    "job_catalog": {}
  }
}
```

### sdet-generator → Healer Handoff

```json
{
  "story_id": "<ID>",
  "script_files": [
    {
      "path": "automation-tests/web/refund/refund.spec.ts",
      "application_type": "web",
      "tc_ids_covered": ["TC-WEB-001", "TC-WEB-002"]
    }
  ],
  "tc_ids": ["TC-WEB-001", "TC-WEB-002", "TC-API-001"],
  "coverage_report": {
    "total_tc_ids": 3,
    "covered_tc_ids": ["TC-WEB-001", "TC-WEB-002", "TC-API-001"],
    "missing_tc_ids": [],
    "coverage_percentage": 100
  }
}
```

---

## Coverage Gate

**Before completing this workflow:**

```
IF coverage_report.missing_tc_ids is NOT empty:
  → DO NOT proceed to autonomous-sdet-test-healer
  → Generate scripts for all missing TC IDs
  → Re-verify coverage
  → Only proceed when coverage_percentage = 100
```

---

## Code Standards Enforced

| Standard | Rule |
|---|---|
| TypeScript | `strict: true`; no `any` |
| TC traceability | TC-ID must appear in the test name string |
| No secrets | All URLs, tokens, selectors via `process.env.*` |
| POM for web | Separate `pages/` directory; no selectors in spec files |
| Fixtures for API | Payload factories in `fixtures/` directory |
| Test isolation | `afterEach`/`afterAll` must delete all created test data |
| Assertions | `expect()` must include a `message` string with TC-ID |

---

## Exit Condition

The generator workflow is complete when:
- ✅ `coverage_report.missing_tc_ids` is empty (100% coverage)
- ✅ All generated TypeScript files compile without errors
- ✅ POM classes exist for every distinct web page under test
- ✅ Shared helpers (`auth.ts`, `testData.ts`) are created
- ✅ `test-plans/<story_id>-coverage-report.json` is saved

---

## Error Handling

| Condition | Response |
|---|---|
| TC in plan has no exploration data | WARN: "No selector/endpoint found for <TC-ID>. Using placeholder — manual review required." |
| TypeScript compilation error | FIX: Resolve type errors before proceeding |
| `missing_tc_ids` non-empty after generation | BLOCK: Generate missing scripts before handoff |

---

## Artifacts Produced

| Path | Contents |
|---|---|
| `automation-tests/web/<feature>/pages/` | Page Object Model classes |
| `automation-tests/web/<feature>/*.spec.ts` | Web test specs |
| `automation-tests/api/<feature>/fixtures/` | API payload factories |
| `automation-tests/api/<feature>/*.spec.ts` | API test specs |
| `automation-tests/job/<feature>/helpers/` | Job trigger + poll utilities |
| `automation-tests/job/<feature>/*.spec.ts` | Job test specs |
| `automation-tests/integration/<feature>/*.spec.ts` | Cross-layer test specs |
| `automation-tests/shared/helpers/` | auth, testData, jobHelpers |
| `test-plans/<story_id>-coverage-report.json` | TC → script coverage mapping |

---

## Example Usage

```
Workflow receives from autonomous-qa-explorer:
  story_id: JIRA-1234
  tc_ids: ["TC-WEB-001", "TC-WEB-002", "TC-API-001", ..., "TC-API-009"]
  selector_catalog: { refund_button: "[data-testid='refund-button']" }
  endpoint_catalog: { refund: { path: "/v1/payments/{id}/refund", method: "POST" } }

Generation executes:
  1. Creates RefundPage POM with refund_button locator
  2. Writes automation-tests/web/refund/refund.spec.ts (covers TC-WEB-001, TC-WEB-002)
  3. Writes automation-tests/api/refund/refund.spec.ts (covers TC-API-001 through TC-API-009)
  4. Creates automation-tests/shared/helpers/auth.ts, testData.ts
  5. Verifies: all 15 TC IDs covered → coverage_percentage = 100
  6. Saves: test-plans/JIRA-1234-coverage-report.json
  7. Hands off to: autonomous-sdet-test-healer
```
