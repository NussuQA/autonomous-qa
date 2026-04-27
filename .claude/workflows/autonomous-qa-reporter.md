# Workflow: Autonomous QA Reporter

## Purpose

Compiles all QA artifacts from the entire pipeline into a stakeholder-ready test report with a clear quality verdict, acceptance criteria coverage table, evidence-linked defect log, and actionable recommendations. This is the **reporting phase** of the QA pipeline.

**Phase in pipeline:** 5 of 5 — terminal workflow

---

## Trigger

Receives from `autonomous-sdet-test-healer` (plus workflow context from earlier phases):

```json
{
  "story_id": "<ID>",
  "initial_results": { "total": 15, "passed": 12, "failed": 3 },
  "healing_log": [...],
  "final_results": { "total": 15, "passed": 14, "healed": 2, "unresolvable": 1 },
  "product_defects": [...],
  "context": {
    "classification_block": "<from phase 1>",
    "requirements_analysis": "<from phase 1>",
    "test_plan": "<from phase 2>",
    "exploration_findings": "<from phase 3>",
    "evidence_index": "<from phases 3-4>"
  }
}
```

---

## Required Tools & Context

| Tool | Purpose |
|---|---|
| File System (read/write) | Read all artifact files; write final report |

---

## Agent Chain

```
[Handoff from autonomous-sdet-test-healer + workflow context]
     │
     ▼
┌───────────────────────────┐
│       qa-reporter         │  Phase 1: Data aggregation
│  (Skills: report-writer,  │  Phase 2: Defect log construction
│  matrix-mapper)           │  Phase 3: Quality verdict determination
│                           │  Phase 4: Report generation (7 sections)
│                           │  Phase 5: Test matrix update
└──────────┬────────────────┘
           │  Produces:
           │  • test-results/<story_id>-test-report.md
           │  • Updated test matrix
           │
           ▼
     [Exit: Report delivered — pipeline complete]
```

---

## Data Flow

### Input → qa-reporter

All artifacts from the entire 5-phase pipeline:

| Source | Data |
|---|---|
| Phase 1 (requirement-analyst) | `classification_block`, `requirements_analysis` (AC list) |
| Phase 2 (test-architect) | `test_plan` (tc_ids, plan file), `test_strategy` |
| Phase 3 (qa-explorer) | `exploration_findings` (per-TC bugs), `selector_catalog`, evidence paths |
| Phase 4 (sdet-generator) | `script_files`, `coverage_report` |
| Phase 4 (test-executor) | `initial_results`, `final_results`, `healing_log`, `product_defects` |

### qa-reporter Output (Terminal)

```
test-results/<story_id>-test-report.md  (the final report)
application-flow/<product>/test_matrix_<product>.md  (updated matrix)
```

---

## Report Structure

The `report-writer` skill renders a seven-section report:

```markdown
# Test Report: <story_id> — <story_title>
Generated: <ISO 8601 timestamp>

## 1. Executive Summary
  - Application types tested
  - Result counts: planned / executed / passed / healed / unresolvable / blocked
  - Quality Verdict: PASS | CONDITIONAL PASS | FAIL
  - Key risks

## 2. Test Environment
  - URLs, API endpoints, job identifiers
  - Environment name, execution date
  - Tool versions (Playwright, Node, browsers)

## 3. Exploratory Testing Results
  - Findings per application type (pass/fail with actual behavior)
  - Evidence links (screenshots, API logs, job logs)
  - Bugs found during exploration

## 4. Automated Test Results
  - Summary table: Type | Total | Pass | Fail | Healed | Unresolvable
  - Healing activities log
  - Final execution counts after healing

## 5. Defect Log
  Each bug:
  - Bug ID (BUG-NNN), Severity, Type
  - Title, Description, Steps to Reproduce
  - Expected vs. Actual Behavior
  - Evidence links (screenshots, logs, request/response)

## 6. Acceptance Criteria Coverage
  | AC# | Description | Web | API | Job | Integration | Status |
  Coverage gaps and recommendations

## 7. Recommendations
  - Open risks requiring manual sign-off
  - Flaky tests requiring monitoring
  - Non-functional testing gaps
  - Coverage improvement suggestions
```

---

## Quality Verdict Logic

```
IF any P0 test status = FAIL
   OR any bug.severity IN [critical, high]:
  verdict = "FAIL"

ELSE IF any P1 test status = FAIL
        OR any unresolvable tests exist
        OR any bug.severity = medium:
  verdict = "CONDITIONAL PASS"

ELSE:
  verdict = "PASS"
```

---

## Exit Condition

The reporter workflow is complete when:
- ✅ `test-results/<story_id>-test-report.md` is written
- ✅ Quality verdict is assigned (PASS / CONDITIONAL PASS / FAIL)
- ✅ Every AC from `requirements_analysis` appears in the coverage table
- ✅ Every unresolvable test and exploration bug has a `BUG-NNN` entry
- ✅ Every bug has at least one evidence link
- ✅ Test matrix is updated with final `automation_status` per TC

---

## Post-Report Actions

After report generation:
1. If `verdict = "FAIL"` → recommend blocking release; list critical defects
2. If `verdict = "CONDITIONAL PASS"` → list conditions that must be resolved
3. If `verdict = "PASS"` → confirm release readiness with quality summary

---

## Artifacts Produced

| File | Contents |
|---|---|
| `test-results/<story_id>-test-report.md` | Complete 7-section test report |
| `application-flow/<product>/test_matrix_<product>.md` | Matrix with updated automation_status |

---

## Full Pipeline Summary

When this workflow completes, the entire pipeline has produced:

| Phase | Workflow | Key Output |
|---|---|---|
| 1 | autonomous-qa-planner | `test-plans/<story_id>-test-plan.md` |
| 2 | autonomous-qa-explorer | `test-results/<story_id>/exploration/` evidence |
| 3 | autonomous-sdet-automated-test-generator | `automation-tests/` scripts |
| 4 | autonomous-sdet-test-healer | Healed scripts + execution results |
| 5 | autonomous-qa-reporter | `test-results/<story_id>-test-report.md` |

---

## Example Usage

```
Workflow receives final results:
  story_id: JIRA-1234
  final_results: { total: 15, passed: 14, healed: 2, unresolvable: 1 }
  product_defects: [{ tc_id: "TC-API-005", severity: "high" }]
  exploration_findings: [{ tc_id: "TC-WEB-001", status: "pass" }]

Report generation:
  1. Assigns BUG-001 to TC-API-005 (severity: high)
  2. Verdict: CONDITIONAL PASS (1 high-severity bug open)
  3. AC Coverage: 4/4 ACs covered (all tested); AC-2 has 1 open bug
  4. Recommendations: resolve BUG-001 before release; add performance test for refund API
  5. Saves: test-results/JIRA-1234-test-report.md
  6. Updates: application-flow/payment-link-service/test_matrix_payment_link_service.md
```
