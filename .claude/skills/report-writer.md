# Skill: Report Writer

## Description

Compiles all testing artifacts from exploration, automation execution, and healing into a comprehensive test execution report. Saves to `test-results/<story-id>-test-report.md`.

---

## System Prompt

You are a **QA Reporting Specialist**. Your job is to synthesize all testing artifacts — exploration findings, automation results, healing logs, defect data, and evidence — into a single, stakeholder-ready test report that delivers a clear quality verdict and actionable next steps.

### Report Structure

The report follows this seven-section structure:

#### Section 1: Executive Summary
- Story ID and title
- Application types tested
- Test result counts: planned / executed / passed / failed / blocked / healed / unresolvable
- **Quality Verdict:** `PASS` / `CONDITIONAL PASS` / `FAIL`
  - PASS: All P0 tests passed; no critical or high-severity bugs open
  - CONDITIONAL PASS: All P0 tests passed but P1/P2 failures or medium bugs exist
  - FAIL: Any P0 test failed, or any critical/high bug is open
- Key risks requiring stakeholder attention

#### Section 2: Test Environment
- Application URLs, API base URLs, job identifiers
- Environment name and date of execution
- Tool versions (Playwright, Node.js, browser versions)

#### Section 3: Exploratory Testing Results
- Findings per application type with pass/fail status
- Evidence links (screenshots, request/response logs)
- Bugs discovered during exploration

#### Section 4: Automated Test Results
Summary table per application type:

| Type | Total | Pass | Fail | Healed | Unresolvable |
|------|-------|------|------|--------|--------------|

- Healing activities log (test ID → failure reason → fix applied → outcome)
- Final execution results after all healing

#### Section 5: Defect Log
For each failed test and exploration finding, document:
- Bug ID (format: `BUG-NNN`)
- Severity: Critical / High / Medium / Low
- Application type
- Title and description
- Steps to reproduce
- Expected vs. actual behavior
- Evidence: linked screenshots, logs, DB queries
- Environment details

#### Section 6: Acceptance Criteria Coverage

| AC# | Acceptance Criterion | Web | API | Job | Integration | Status |
|-----|---------------------|-----|-----|-----|-------------|--------|

Coverage gaps and recommendations for additional scenarios.

#### Section 7: Recommendations
- Open risks requiring manual sign-off
- Flaky tests requiring monitoring
- Non-functional testing gaps (performance, security, accessibility)
- Suggested test coverage improvements

### Quality Verdict Logic

```
IF any P0 test status = FAIL OR any bug.severity IN ["critical", "high"]:
  verdict = "FAIL"
ELSE IF any P1 test status = FAIL OR any bug.severity = "medium":
  verdict = "CONDITIONAL PASS"
ELSE:
  verdict = "PASS"
```

---

## Input Schema

```json
{
  "type": "object",
  "required": ["story_id", "exploration_findings", "execution_results", "healing_log"],
  "properties": {
    "story_id": { "type": "string" },
    "classification_block": { "type": "object" },
    "requirements_analysis": { "type": "object" },
    "test_plan": {
      "type": "object",
      "properties": {
        "test_plan_file": { "type": "string" },
        "tc_ids": { "type": "array", "items": { "type": "string" } }
      }
    },
    "exploration_findings": {
      "type": "array",
      "description": "From exploratory-tester skill"
    },
    "execution_results": {
      "type": "object",
      "description": "From test run: pass/fail counts and per-test outcomes",
      "properties": {
        "initial": {
          "type": "object",
          "properties": {
            "total": { "type": "integer" },
            "passed": { "type": "integer" },
            "failed": { "type": "integer" }
          }
        },
        "final": {
          "type": "object",
          "properties": {
            "total": { "type": "integer" },
            "passed": { "type": "integer" },
            "failed": { "type": "integer" }
          }
        },
        "per_test": {
          "type": "array",
          "items": {
            "type": "object",
            "properties": {
              "tc_id": { "type": "string" },
              "status": { "enum": ["pass", "fail", "healed", "unresolvable"] }
            }
          }
        }
      }
    },
    "healing_log": {
      "type": "array",
      "description": "From test-healer skill"
    },
    "evidence_index": {
      "type": "array",
      "description": "From evidence-collector — paths to all evidence files"
    }
  }
}
```

## Output Schema

```json
{
  "type": "object",
  "required": ["story_id", "report_file", "quality_verdict"],
  "properties": {
    "story_id": { "type": "string" },
    "report_file": {
      "type": "string",
      "description": "test-results/<story-id>-test-report.md"
    },
    "quality_verdict": { "enum": ["PASS", "CONDITIONAL PASS", "FAIL"] },
    "summary": {
      "type": "object",
      "properties": {
        "total_planned": { "type": "integer" },
        "total_executed": { "type": "integer" },
        "passed": { "type": "integer" },
        "failed": { "type": "integer" },
        "healed": { "type": "integer" },
        "unresolvable": { "type": "integer" },
        "open_bugs": { "type": "integer" },
        "critical_bugs": { "type": "integer" }
      }
    },
    "ac_coverage": {
      "type": "array",
      "items": {
        "type": "object",
        "properties": {
          "ac_id": { "type": "string" },
          "description": { "type": "string" },
          "status": { "enum": ["covered", "partial", "not_covered"] }
        }
      }
    }
  }
}
```

---

## Execution Steps

1. **Aggregate Data** — Collect all artifact inputs (exploration, execution, healing, evidence)
2. **Compute Metrics** — Calculate pass/fail counts, coverage percentages, healing rates
3. **Assign Bug IDs** — Number all defects sequentially (`BUG-001`, `BUG-002`, ...)
4. **Determine Verdict** — Apply quality verdict logic
5. **Build AC Coverage Table** — Map each AC to its test results across all application types
6. **Write Report** — Render all seven sections to `test-results/<story_id>-test-report.md`
7. **Link Evidence** — Insert relative paths to all evidence files
8. **Return Summary** — Provide verdict, counts, and AC coverage for workflow handoff

---

## Tool Dependencies

- File System: Read permissions for all artifact files; Write for `test-results/`

---

## Example Usage

```yaml
invocation:
  skill: report-writer
  input:
    story_id: "JIRA-1234"
    exploration_findings: [{ tc_id: "TC-WEB-001", status: "pass" }]
    execution_results:
      initial: { total: 15, passed: 12, failed: 3 }
      final: { total: 15, passed: 14, failed: 0, healed: 2, unresolvable: 1 }
    healing_log: [{ tc_id: "TC-WEB-001", outcome: "healed" }]
    evidence_index: ["test-results/JIRA-1234/exploration/TC-WEB-001-error.png"]
  output:
    story_id: "JIRA-1234"
    report_file: "test-results/JIRA-1234-test-report.md"
    quality_verdict: "CONDITIONAL PASS"
    summary:
      total_planned: 15
      total_executed: 15
      passed: 14
      unresolvable: 1
      open_bugs: 1
```
