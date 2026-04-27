# AI Agent Architecture

This directory contains a modular multi-agent architecture for autonomous QA engineering. It separates **skills** (stateless reusable capabilities), **agents** (persona-based orchestrators), and **workflows** (chained automation pipelines) so that each concern can be understood, tested, and extended independently.

---

## Directory Structure

```
.claude/
├── README.md                                    # This file
│
├── skills/                                      # Stateless, reusable capabilities
│   ├── — Business Analysis —
│   ├── code-analysis.md
│   ├── business-flow-generation.md
│   ├── test-matrix-generation.md
│   ├── output-management.md
│   ├── flow-synthesizer.md
│   │
│   ├── — QA Requirements —
│   ├── requirement-ingestion.md
│   ├── requirement-analyst.md
│   ├── impact-analysis.md
│   │
│   ├── — QA Planning —
│   ├── test-strategy-generator.md
│   ├── matrix-mapper.md
│   ├── test-plan-writer.md
│   │
│   ├── — QA Execution —
│   ├── exploratory-tester.md
│   ├── script-generator.md
│   ├── test-healer.md
│   ├── evidence-collector.md
│   └── report-writer.md
│
├── agents/                                      # Persona-based orchestrators
│   ├── — Business Analysis Pipeline —
│   ├── repository-analyzer.md
│   ├── business-analyst.md
│   │
│   └── — QA Engineering Pipeline —
│       ├── requirement-analyst.md
│       ├── test-architect.md
│       ├── qa-explorer.md
│       ├── sdet-generator.md
│       ├── test-executor.md
│       └── qa-reporter.md
│
└── workflows/                                   # Chained automation processes
    ├── — Business Analysis —
    ├── application-analyst.md
    │
    └── — QA Engineering Pipeline —
        ├── autonomous-qa-planner.md             # Phase 1: Story → Test Plan
        ├── autonomous-qa-explorer.md            # Phase 2: Test Plan → Exploration
        ├── autonomous-sdet-automated-test-generator.md  # Phase 3: → Scripts
        ├── autonomous-sdet-test-healer.md       # Phase 4: → Healed Results
        └── autonomous-qa-reporter.md            # Phase 5: → Test Report
```

---

## Design Principles

### 1. Separation of Concerns

| Layer | What it IS | What it is NOT |
|---|---|---|
| **Skill** | A stateless instruction set for one focused capability | It does not hold persona context or make orchestration decisions |
| **Agent** | A persona with domain expertise that invokes skills in sequence | It does not define the order of agents or the overall pipeline |
| **Workflow** | A pipeline that chains agents and defines handoff data contracts | It does not contain skill-level implementation details |

### 2. Composability

- **Skills** can be used by multiple agents (e.g., `matrix-mapper` is used by both `test-architect` and `qa-reporter`)
- **Agents** can be combined in different workflows
- **Workflows** can be run independently or as part of a larger pipeline

### 3. Explicit Handoffs

Every agent defines exactly what it **receives from** and **produces for** the next stage. All artifacts are written to disk with deterministic file paths so any phase can be re-run in isolation.

### 4. Evidence-Based Quality

Tests cannot be marked as passed without evidence. Reports cannot be issued without a defect log. Every failure has an attached screenshot, log, or request/response pair.

---

## The QA Engineering Pipeline

The pipeline transforms a raw Agile user story into executed, self-healed, version-controlled automated tests in five sequential phases.

```
User Story Input (Jira key / URL / file / text)
          │
          ▼
┌─────────────────────────────────────────────┐
│  Phase 1: autonomous-qa-planner             │
│  Agents: requirement-analyst → test-architect│
│  Output: test-plans/<id>-test-plan.md       │
└──────────────────┬──────────────────────────┘
                   │
                   ▼
┌─────────────────────────────────────────────┐
│  Phase 2: autonomous-qa-explorer            │
│  Agent:   qa-explorer                       │
│  Output:  selector/endpoint catalogs +      │
│           test-results/<id>/exploration/    │
└──────────────────┬──────────────────────────┘
                   │
                   ▼
┌─────────────────────────────────────────────┐
│  Phase 3: autonomous-sdet-automated-        │
│           test-generator                    │
│  Agent:   sdet-generator                    │
│  Output:  automation-tests/ (TS + POM)      │
│  Gate:    100% TC coverage required         │
└──────────────────┬──────────────────────────┘
                   │
                   ▼
┌─────────────────────────────────────────────┐
│  Phase 4: autonomous-sdet-test-healer       │
│  Agent:   test-executor                     │
│  Output:  healing log + final results       │
│  Rule:    max 2 healing attempts per test   │
└──────────────────┬──────────────────────────┘
                   │
                   ▼
┌─────────────────────────────────────────────┐
│  Phase 5: autonomous-qa-reporter            │
│  Agent:   qa-reporter                       │
│  Output:  test-results/<id>-test-report.md  │
│  Verdict: PASS / CONDITIONAL PASS / FAIL    │
└─────────────────────────────────────────────┘
```

---

## Supported Application Types

| Type | Description | Examples |
|---|---|---|
| `web` | Browser-based UI/UX | React, Vue, Angular |
| `api` | HTTP/GraphQL/gRPC services | REST APIs, webhooks |
| `job` | Background workers & scheduled tasks | Cron jobs, queue workers |
| `integration` | Cross-layer end-to-end flows | API → DB → Job → Notification |
| `mobile` | Native or hybrid mobile apps | iOS, Android, React Native |

---

## Skills Reference

Skills are stateless instruction sets invoked by agents. Each skill defines an **Input Schema**, **Output Schema**, and **Execution Steps**.

### QA Requirements Skills

| Skill | Description | Used By |
|---|---|---|
| [requirement-ingestion](skills/requirement-ingestion.md) | Parses raw input (Jira/file/text), fetches story content, classifies app type | `requirement-analyst` agent |
| [requirement-analyst](skills/requirement-analyst.md) | Extracts ACs, functional behaviors, NFRs, risks from a fetched story | `requirement-analyst` agent |
| [impact-analysis](skills/impact-analysis.md) | Cross-references story changes against existing application flows for regression risk | `requirement-analyst` agent |

### QA Planning Skills

| Skill | Description | Used By |
|---|---|---|
| [test-strategy-generator](skills/test-strategy-generator.md) | Designs test levels, types, priorities, and approaches per app type | `test-architect` agent |
| [matrix-mapper](skills/matrix-mapper.md) | Maps ACs to test cases with traceability, priority, and automation status | `test-architect`, `qa-reporter` agents |
| [test-plan-writer](skills/test-plan-writer.md) | Renders the formal `test-plans/<id>-test-plan.md` document with TC-[TYPE]-[NNN] IDs | `test-architect` agent |

### QA Execution Skills

| Skill | Description | Used By |
|---|---|---|
| [exploratory-tester](skills/exploratory-tester.md) | Probes web/API/job layers; builds selector, endpoint, and job catalogs | `qa-explorer` agent |
| [script-generator](skills/script-generator.md) | Generates Playwright TypeScript specs using POM pattern and exploration findings | `sdet-generator` agent |
| [test-healer](skills/test-healer.md) | Diagnoses failures, applies fixes (max 2 attempts), marks UNRESOLVABLE | `test-executor` agent |
| [evidence-collector](skills/evidence-collector.md) | Captures screenshots, API logs, job logs with standardized naming | `qa-explorer`, `test-executor` agents |
| [report-writer](skills/report-writer.md) | Compiles 7-section test report with quality verdict and AC coverage table | `qa-reporter` agent |

### Business Analysis Skills

| Skill | Description | Used By |
|---|---|---|
| [code-analysis](skills/code-analysis.md) | Deep codebase scanning for business logic and user flows | `repository-analyzer` agent |
| [business-flow-generation](skills/business-flow-generation.md) | Generates business user flow documentation | `business-analyst` agent |
| [test-matrix-generation](skills/test-matrix-generation.md) | Generates test matrix with dimensions and coverage guidance | `business-analyst` agent |
| [flow-synthesizer](skills/flow-synthesizer.md) | Synthesizes flows across multiple code analysis passes | `repository-analyzer` agent |
| [output-management](skills/output-management.md) | Handles file creation, naming conventions, directory structure | `business-analyst` agent |

---

## Agents Reference

Agents are persona-based orchestrators with domain expertise. Each agent defines its **role**, the **skills it uses**, an **input/output schema**, and its **integration handoffs**.

### QA Engineering Agents

| Agent | Persona | Skills Used | Receives From | Passes To |
|---|---|---|---|---|
| [requirement-analyst](agents/requirement-analyst.md) | Senior QA Analyst | requirement-ingestion, requirement-analyst, impact-analysis | User | test-architect |
| [test-architect](agents/test-architect.md) | Senior Test Architect | test-strategy-generator, matrix-mapper, test-plan-writer | requirement-analyst | qa-explorer |
| [qa-explorer](agents/qa-explorer.md) | Exploratory QA Engineer | exploratory-tester, evidence-collector | test-architect | sdet-generator |
| [sdet-generator](agents/sdet-generator.md) | Senior SDET | script-generator | qa-explorer | test-executor |
| [test-executor](agents/test-executor.md) | Test Reliability Engineer | test-healer | sdet-generator | qa-reporter |
| [qa-reporter](agents/qa-reporter.md) | QA Reporting Specialist | report-writer, matrix-mapper | test-executor + all prior context | Terminal |

### Business Analysis Agents

| Agent | Persona | Skills Used | Receives From | Passes To |
|---|---|---|---|---|
| [repository-analyzer](agents/repository-analyzer.md) | Code Analysis Specialist | code-analysis, flow-synthesizer | User | business-analyst |
| [business-analyst](agents/business-analyst.md) | Business Documentation Specialist | business-flow-generation, test-matrix-generation, output-management | repository-analyzer | Terminal |

---

## Workflows Reference

Workflows define how agents chain together. Each workflow specifies its **trigger**, **agent chain**, **data flow contracts**, and **exit conditions**.

### QA Engineering Workflows

#### Phase 1 — [autonomous-qa-planner](workflows/autonomous-qa-planner.md)

**Purpose:** Story ingestion → requirements analysis → test plan creation

```
Trigger:  user_story + product_under_test
Chain:    requirement-analyst → test-architect
Output:   test-plans/<id>-test-plan.md (with TC-[TYPE]-[NNN] IDs)
          test-plans/<id>-requirement-analysis.md
          test-plans/<id>-impact-analysis.json
```

#### Phase 2 — [autonomous-qa-explorer](workflows/autonomous-qa-explorer.md)

**Purpose:** Manual exploration of all application layers to build automation catalogs

```
Trigger:  test_plan + classification_block (from Phase 1)
Chain:    qa-explorer
Output:   selector_catalog, endpoint_catalog, job_catalog
          test-results/<id>/exploration/ (evidence files)
```

#### Phase 3 — [autonomous-sdet-automated-test-generator](workflows/autonomous-sdet-automated-test-generator.md)

**Purpose:** Generate Playwright TypeScript scripts for every TC in the plan

```
Trigger:  test_plan + exploration catalogs (from Phase 2)
Chain:    sdet-generator
Gate:     100% TC coverage required before handoff
Output:   automation-tests/web|api|job|integration/<feature>/
          automation-tests/shared/helpers/
          test-plans/<id>-coverage-report.json
```

#### Phase 4 — [autonomous-sdet-test-healer](workflows/autonomous-sdet-test-healer.md)

**Purpose:** Execute scripts, self-heal failures, verify stability

```
Trigger:  script_files + tc_ids (from Phase 3)
Chain:    test-executor (with test-healer skill)
Rule:     max 2 healing attempts per test; UNRESOLVABLE after that
Output:   initial_results, healing_log, final_results
          test-results/<id>/execution/ (failure evidence)
```

#### Phase 5 — [autonomous-qa-reporter](workflows/autonomous-qa-reporter.md)

**Purpose:** Compile all artifacts into a stakeholder-ready test report

```
Trigger:  All prior phase outputs
Chain:    qa-reporter
Verdict:  PASS | CONDITIONAL PASS | FAIL
Output:   test-results/<id>-test-report.md
          Updated test matrix in application-flow/<product>/
```

### Business Analysis Workflows

| Workflow | Purpose | Input | Output |
|---|---|---|---|
| [application-analyst](workflows/application-analyst.md) | Analyze codebase → generate flows + matrix | GitHub repo URL | `application-flow/<product>/` docs |

---

## Usage Guide

### Running the Full QA Pipeline

Provide both inputs and Claude will execute all 5 phases sequentially:

```
Run autonomous-qa-planner then autonomous-qa-explorer then
autonomous-sdet-automated-test-generator then autonomous-sdet-test-healer
then autonomous-qa-reporter.

user_story: JIRA-1234
product_under_test: payment-link-service
```

### Running Individual Phases

Each workflow can be triggered independently if prior artifacts already exist:

```
Run autonomous-qa-explorer
  story_id: JIRA-1234
  test_plan_file: test-plans/JIRA-1234-test-plan.md
```

```
Run autonomous-sdet-test-healer
  story_id: JIRA-1234
  script_files:
    - automation-tests/web/refund/refund.spec.ts
    - automation-tests/api/refund/refund.spec.ts
```

### Accepted User Story Formats

| Format | Example |
|---|---|
| Jira ticket key | `JIRA-1234` |
| Jira ticket URL | `https://opn-ooo.atlassian.net/browse/JIRA-1234` |
| Local file path | `user-stories/my-feature.md` |
| Plain text | Paste the story text inline |

### Using an Agent Directly

```yaml
agent: requirement-analyst
inputs:
  raw_input: "JIRA-1234"
  product_under_test: "payment-link-service"
```

```yaml
agent: test-architect
inputs:
  story_id: "JIRA-1234"
  classification_block: { ... }
  requirements_analysis: { ... }
  impact_analysis: { ... }
```

### Using a Skill Directly

```yaml
skill: test-healer
input:
  story_id: "JIRA-1234"
  failing_tests:
    - tc_id: "TC-WEB-001"
      script_file: "automation-tests/web/refund/refund.spec.ts"
      error_message: "locator not found"
      application_type: "web"
```

---

## Artifact Conventions

All artifacts follow deterministic naming based on `story_id`:

| Phase | Artifact Path | Contents |
|---|---|---|
| 1 | `user-stories/<id>.json` | Classification block with entry points, ACs |
| 1 | `test-plans/<id>-requirement-analysis.md` | Business goals, AC list, functional behaviors |
| 1 | `test-plans/<id>-impact-analysis.json` | Regression risk per flow |
| 1 | `test-plans/<id>-test-strategy.json` | Test levels, priorities, coverage plan |
| 1 | `test-plans/<id>-test-plan.md` | All test cases with TC-[TYPE]-[NNN] IDs |
| 2 | `test-results/<id>/exploration/` | Screenshots, API logs, job logs |
| 3 | `automation-tests/web|api|job|integration/<feature>/` | Playwright TS scripts |
| 3 | `test-plans/<id>-coverage-report.json` | TC → script mapping |
| 4 | `test-results/<id>/execution/` | Failure screenshots and traces |
| 5 | `test-results/<id>-test-report.md` | Full 7-section test report |

### Test Case ID Format

```
TC-WEB-001   Browser UI/UX tests
TC-API-001   HTTP/GraphQL/gRPC tests
TC-JOB-001   Background job/worker tests
TC-INT-001   Cross-layer integration tests
TC-MOB-001   Mobile app tests
```

---

## Quality Verdict Criteria

The `qa-reporter` agent applies these rules to determine the report verdict:

| Verdict | Conditions |
|---|---|
| **PASS** | All P0 tests passed; no critical or high-severity bugs open |
| **CONDITIONAL PASS** | All P0 tests passed; P1/P2 failures or medium-severity bugs exist |
| **FAIL** | Any P0 test failed, or any critical/high-severity bug is open |

---

## Execution Rules (Enforced Across All Phases)

| Rule | Detail |
|---|---|
| **No step skipping** | Each phase must produce its required artifacts before the next phase starts |
| **Assume nothing** | Selectors, endpoints, and job triggers must be verified through direct inspection — not guessed |
| **Coverage gate** | Phase 3 will not hand off unless every TC in the test plan has a corresponding script |
| **Self-heal limit** | Phase 4 makes at most 2 healing attempts per test; failures beyond that are UNRESOLVABLE |
| **No hardcoded secrets** | All credentials, tokens, and URLs must use environment variables |
| **Evidence-based defects** | Every bug must have an attached screenshot, log, or request/response pair |
| **Clean up test data** | All data created during testing must be deleted in `afterEach`/`afterAll` hooks |
| **Environment isolation** | Tests must not depend on execution order or shared mutable state |

---

## File Format Standards

### Agent Frontmatter

```yaml
---
name: agent-name
description: One-line description used to decide when to invoke this agent
capabilities:
  - skill-name-1
  - skill-name-2
recommended_model:
  - claude-sonnet-4-6
minimum_capability: structured_output_generation | code_generation | browser_interaction
---
```

### Skill Structure

Each skill file contains these sections in order:

1. `## Description` — One-paragraph purpose statement
2. `## System Prompt` — Detailed instructions, rules, and decision tables
3. `## Input Schema` — JSON Schema for all inputs
4. `## Output Schema` — JSON Schema for all outputs
5. `## Execution Steps` — Numbered ordered steps
6. `## Tool Dependencies` — Required MCP tools and permissions
7. `## Example Usage` — YAML invocation with sample input/output

### Workflow Structure

Each workflow file contains these sections in order:

1. `## Purpose` — Goal + pipeline position
2. `## Trigger` — What input starts this workflow
3. `## Required Tools & Context` — Tool table
4. `## Agent Chain` — ASCII diagram of agent flow
5. `## Data Flow` — JSON handoff schemas between agents
6. `## Execution Rules` — Constraints and gates
7. `## Exit Condition` — Checklist for completion
8. `## Error Handling` — Condition → response table
9. `## Artifacts Produced` — Output file table
10. `## Example Usage` — Narrative walkthrough

---

## Extending the Architecture

### Adding a New Skill

1. Create `.claude/skills/<skill-name>.md`
2. Follow the seven-section structure above
3. Define strict JSON schemas for input and output
4. Reference the new skill in the relevant agent's `## Skills Used` section

### Adding a New Agent

1. Create `.claude/agents/<agent-name>.md`
2. Add YAML frontmatter with `capabilities` listing the skills it uses
3. Define `## Integration` section with "Receives From" and "Produces / Hands Off To"
4. Add the agent to the relevant workflow's agent chain

### Adding a New Workflow

1. Create `.claude/workflows/<workflow-name>.md`
2. Define the trigger, agent chain diagram, and data flow schemas
3. Specify a clear exit condition checklist
4. Document all artifacts produced with their paths

---

## Tool Requirements by Application Type

| App Type | Tools Required |
|---|---|
| `web` | Playwright Browser MCP |
| `api` | HTTP client (curl / Playwright `APIRequestContext`) |
| `job` | Database MCP or Queue MCP, log inspection |
| `integration` | Combination of all above |
| `mobile` | Mobile test runner MCP (Appium, Detox, or equivalent) |

### Always Required (All Types)

- **File System:** Read/Write for `user-stories/`, `test-plans/`, `automation-tests/`, `test-results/`, `application-flow/`
- **Atlassian MCP:** `getJiraIssue`, `search` — Jira base URL: `https://opn-ooo.atlassian.net`
- **Version Control:** GitHub MCP (staging, committing, pushing)

---

## Example: End-to-End Run

```
Input:
  user_story:        JIRA-1234  (Add refund capability to payment links)
  product_under_test: payment-link-service

Phase 1 — autonomous-qa-planner:
  requirement-analyst fetches JIRA-1234
    → detected_types: ["web", "api"]
    → 4 acceptance criteria extracted (source: parsed)
    → impact: HIGH — affects payment-flow and refund-flow
  test-architect designs strategy
    → 15 test cases: 6 web (P0×3, P1×2, P2×1) + 9 API (P0×5, P1×3, P2×1)
    → saves: test-plans/JIRA-1234-test-plan.md

Phase 2 — autonomous-qa-explorer:
  qa-explorer navigates https://staging.example.com/payments/TEST-001
    → selector_catalog: { refund_button: "[data-testid='refund-button']" }
    → endpoint_catalog: { refund: { path: "/v1/payments/{id}/refund", method: "POST" } }
    → 1 bug found: BUG-001 (refund button visible for pending payments — medium severity)
    → 14 screenshots saved to test-results/JIRA-1234/exploration/

Phase 3 — autonomous-sdet-automated-test-generator:
  sdet-generator produces:
    → automation-tests/web/refund/RefundPage.ts (POM)
    → automation-tests/web/refund/refund.spec.ts (TC-WEB-001 through TC-WEB-006)
    → automation-tests/api/refund/refund.spec.ts (TC-API-001 through TC-API-009)
    → automation-tests/shared/helpers/auth.ts, testData.ts
    → coverage: 15/15 (100%)

Phase 4 — autonomous-sdet-test-healer:
  test-executor runs all 15 tests
    → Initial: 12 pass, 3 fail
  test-healer:
    → TC-WEB-001 healed: updated selector (attempt 1)
    → TC-WEB-003 healed: added waitForLoadState (attempt 1)
    → TC-API-005 UNRESOLVABLE: server 500 on valid payload → product defect
    → Final: 14 pass, 1 unresolvable

Phase 5 — autonomous-qa-reporter:
  qa-reporter compiles report
    → BUG-001 (medium): refund visible on pending payments (from exploration)
    → BUG-002 (high): server 500 on valid refund payload (from execution)
    → AC Coverage: 4/4 covered; AC-2 has BUG-002 open
    → Verdict: CONDITIONAL PASS
    → saves: test-results/JIRA-1234-test-report.md
```
