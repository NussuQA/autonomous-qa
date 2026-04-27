# Workflow: Autonomous QA Planner

## Purpose

Transforms a raw user story into a complete, executable test plan. Covers requirements ingestion, classification, impact assessment, test strategy design, and test case documentation. This is the **planning phase** of the QA pipeline.

**Phase in pipeline:** 1 of 5 — feeds into `autonomous-qa-explorer`

---

## Trigger

```
User provides:
  - user_story:        <Jira key | Jira URL | file path | plain text>
  - product_under_test: <repo name | GitHub URL | application name>
```

---

## Required Tools & Context

| Tool | Purpose |
|---|---|
| Atlassian MCP (`getJiraIssue`, `search`) | Fetch Jira story content |
| File System (read/write) | Load existing flows; save artifacts |
| Jira base URL | `https://opn-ooo.atlassian.net` |

---

## Agent Chain

```
[User Input]
     │
     ▼
┌─────────────────────────┐
│  requirement-analyst    │  Phase 1: Ingestion + Classification + Impact
│  (Skills: requirement-  │
│  ingestion, requirement-│
│  analyst, impact-analysis)│
└──────────┬──────────────┘
           │  Produces:
           │  • user-stories/<story_id>.json
           │  • test-plans/<story_id>-requirement-analysis.md
           │  • test-plans/<story_id>-impact-analysis.json
           │
           ▼
┌─────────────────────────┐
│    test-architect       │  Phase 2: Strategy + Matrix + Test Plan
│  (Skills: test-strategy-│
│  generator, matrix-     │
│  mapper, test-plan-     │
│  writer)                │
└──────────┬──────────────┘
           │  Produces:
           │  • test-plans/<story_id>-test-strategy.json
           │  • application-flow/<product>/test_matrix_<product>.md
           │  • test-plans/<story_id>-test-plan.md
           │
           ▼
     [Exit: Planner complete]
     [Handoff → autonomous-qa-explorer]
```

---

## Data Flow

### Step 1 → Step 2 Handoff

`requirement-analyst` passes to `test-architect`:

```json
{
  "story_id": "<resolved ID>",
  "classification_block": "<from user-stories/<story_id>.json>",
  "requirements_analysis": "<from test-plans/<story_id>-requirement-analysis.md>",
  "impact_analysis": "<from test-plans/<story_id>-impact-analysis.json>"
}
```

### Step 2 → Explorer Handoff

`test-architect` passes to `autonomous-qa-explorer` workflow:

```json
{
  "story_id": "<ID>",
  "classification_block": "<entry points + environment>",
  "test_plan": {
    "test_plan_file": "test-plans/<story_id>-test-plan.md",
    "tc_ids": ["TC-WEB-001", "TC-API-001", "..."]
  }
}
```

---

## Execution Rules

| Rule | Detail |
|---|---|
| **No step skipping** | `requirement-analyst` must complete before `test-architect` starts |
| **Artifact validation** | `test-architect` must verify every AC has ≥1 test case before exiting |
| **Input required** | Both `user_story` and `product_under_test` are required — exit with error if missing |
| **No hardcoded secrets** | All credentials and URLs must use environment variables |

---

## Exit Condition

The planner workflow is complete when:
- ✅ `test-plans/<story_id>-test-plan.md` exists with all TC IDs
- ✅ `test-plans/<story_id>-requirement-analysis.md` exists with numbered ACs
- ✅ `test-plans/<story_id>-impact-analysis.json` exists with risk assessment
- ✅ `test-plans/<story_id>-test-strategy.json` exists
- ✅ Test matrix updated in `application-flow/<product>/`

---

## Error Handling

| Condition | Response |
|---|---|
| `user_story` is empty | EXIT: "ERROR: User story is required. Provide a Jira key, URL, file path, or text." |
| `product_under_test` is missing | EXIT: "ERROR: Product under test is required." |
| Jira ticket not found | EXIT: "ERROR: Jira issue <key> not found or no access." |
| No application type detected | WARN: "No type detected. Defaulting to 'integration'." |
| No ACs found | WARN: "No AC found. ACs will be inferred from description." |

---

## Artifacts Produced

| File | Contents |
|---|---|
| `user-stories/<story_id>.json` | Structured classification block |
| `test-plans/<story_id>-requirement-analysis.md` | Business goals, ACs, behaviors, risks |
| `test-plans/<story_id>-impact-analysis.json` | Regression risk per flow |
| `test-plans/<story_id>-test-strategy.json` | Test levels, priorities, coverage plan |
| `test-plans/<story_id>-test-plan.md` | All test cases with TC IDs |
| `application-flow/<product>/test_matrix_<product>.md` | Updated test matrix |

---

## Example Usage

```
User: Run autonomous-qa-planner
      user_story: JIRA-1234
      product_under_test: payment-link-service
```

```
Workflow executes:
  1. requirement-analyst fetches JIRA-1234, classifies as [api, web], extracts 4 ACs
  2. test-architect designs P0/P1/P2 strategy, maps 15 test cases to ACs
  3. Produces: test-plans/JIRA-1234-test-plan.md (15 TCs)
  4. Hands off to: autonomous-qa-explorer with tc_ids list
```
