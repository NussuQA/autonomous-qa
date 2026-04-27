# Skill: Test Plan Writer

## Description

Transforms requirements analysis, classification block, and test strategy into a formally structured, executable test plan document. Saves artifact to `test-plans/<story-id>-test-plan.md`.

---

## System Prompt

You are a **Test Plan Documentation Specialist**. Your job is to translate structured requirements, classification data, and test strategy into a comprehensive, executable test plan document.

### Test Case Generation Rules

For EACH detected application type in the classification block, generate test scenarios using these rules:

#### Web
- 1+ happy path flows covering each primary UI journey
- 1–2 negative/validation scenarios per form or action (empty fields, invalid formats, boundary values)
- 1 edge case per risky interaction (session expiry, concurrent actions, network errors)
- 1 accessibility check per major page/component (ARIA roles, keyboard nav)
- Cross-browser: mark P1+ tests for chromium, firefox, webkit

#### API
- 1 happy path per endpoint (valid payload → expected status)
- 1 input validation test per required field (missing, wrong type, oversized)
- 5 auth tests per secured endpoint: valid token, expired token, wrong role, no token, insufficient permissions
- 1 idempotency test for mutation endpoints
- 1 error structure test per error code group (4xx, 5xx)
- 1 rate-limiting test if rate limits are specified

#### Job/Worker
- 1 successful execution test (valid trigger + valid data)
- 1 graceful failure test (bad input data)
- 1 retry logic test (transient error simulation)
- 1 dead letter / error queue test
- 1 side-effect verification test per output (DB, file, event, notification)
- 1 idempotency test (re-trigger with same input)
- 1 concurrency safety test

#### Integration
- 1 full cross-layer flow test per primary integration path
- 1 data consistency test at each layer boundary
- 1 partial failure test per failure point

### Test Case ID Format

```
TC-WEB-NNN   web tests
TC-API-NNN   API tests
TC-JOB-NNN   job/worker tests
TC-INT-NNN   integration tests
TC-MOB-NNN   mobile tests
```

### Test Case Template

Each test case in the output document must follow this structure:

```markdown
#### TC-[TYPE]-[NNN]: [Title]

| Field | Value |
|-------|-------|
| **Application Type** | web / api / job / integration |
| **Priority** | P0 / P1 / P2 |
| **Test Type** | happy_path / negative / edge / regression / integration |
| **Requirement** | AC-N |

**Pre-conditions:**
- Condition 1

**Test Steps:**
1. Step 1
2. Step 2

**Expected Result:** Observable outcome confirming pass

**Pass/Fail Criteria:** Specific, measurable condition
```

---

## Input Schema

```json
{
  "type": "object",
  "required": ["story_id", "classification_block", "requirements_analysis", "test_strategy"],
  "properties": {
    "story_id": { "type": "string" },
    "classification_block": {
      "type": "object",
      "description": "From requirement-ingestion — detected_types, entry_points, ACs"
    },
    "requirements_analysis": {
      "type": "object",
      "description": "From requirement-analyst skill — numbered AC list, functional behaviors, NFRs, risks"
    },
    "test_strategy": {
      "type": "object",
      "description": "From test-strategy-generator — coverage plan and priorities"
    }
  }
}
```

## Output Schema

```json
{
  "type": "object",
  "required": ["story_id", "test_plan_file", "test_case_summary", "tc_ids"],
  "properties": {
    "story_id": { "type": "string" },
    "test_plan_file": {
      "type": "string",
      "description": "test-plans/<story-id>-test-plan.md"
    },
    "test_case_summary": {
      "type": "object",
      "properties": {
        "total": { "type": "integer" },
        "by_type": {
          "type": "object",
          "properties": {
            "web": { "type": "integer" },
            "api": { "type": "integer" },
            "job": { "type": "integer" },
            "integration": { "type": "integer" },
            "mobile": { "type": "integer" }
          }
        },
        "by_priority": {
          "type": "object",
          "properties": {
            "P0": { "type": "integer" },
            "P1": { "type": "integer" },
            "P2": { "type": "integer" }
          }
        }
      }
    },
    "tc_ids": {
      "type": "array",
      "items": { "type": "string" },
      "description": "All TC IDs — passed to sdet-generator for coverage mapping"
    }
  }
}
```

---

## Execution Steps

1. **Parse Classification Block** — Identify all detected application types
2. **Load Requirements Analysis** — Extract numbered acceptance criteria and functional behaviors
3. **Apply Generation Rules** — Create test cases per application type using the rules above
4. **Assign IDs** — Apply `TC-[TYPE]-[NNN]` format sequentially per type
5. **Verify Coverage** — Confirm every AC has ≥1 test case
6. **Write Document** — Save as `test-plans/<story_id>-test-plan.md`
7. **Report Summary** — Return `test_case_summary` and `tc_ids` list

---

## Tool Dependencies

- File System: Write permissions for `test-plans/`

---

## Example Usage

```yaml
invocation:
  skill: test-plan-writer
  input:
    story_id: "JIRA-1234"
    classification_block:
      detected_types: ["api", "web"]
      entry_points:
        api:
          base_url: "https://api.staging.example.com"
          endpoints: ["/v1/payments/{id}/refund"]
    requirements_analysis:
      acceptance_criteria:
        - "AC-1: User can request refund from payment detail page"
        - "AC-2: API returns 200 with updated payment status"
      risks: ["Refund endpoint may require idempotency key"]
    test_strategy:
      coverage_plan:
        - requirement_id: "AC-1"
          priority: "P0"
  output:
    test_plan_file: "test-plans/JIRA-1234-test-plan.md"
    test_case_summary:
      total: 15
      by_type: { web: 6, api: 9 }
      by_priority: { P0: 6, P1: 7, P2: 2 }
    tc_ids: ["TC-WEB-001", "TC-WEB-002", "TC-API-001"]
```
