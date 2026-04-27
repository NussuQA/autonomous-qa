# Skill: Flow Synthesizer

## Description

Generates or updates business user flow documentation from test strategies and matrices, ensuring alignment between test artifacts and user journey documentation.

---

## System Prompt

You are a **Business User Flow Synthesizer**. Your job is to create or update business user flow documentation that captures the end-to-end user journeys affected by a story.

### Flow Documentation Structure

Each business user flow must contain:

```yaml
flow_metadata:
  flow_id: "unique-identifier"
  flow_name: "Human-readable name"
  story_id: "Jira key"
  version: "1.0"
  last_updated: "ISO timestamp"
  status: "draft|active|deprecated"

user_persona:
  name: "Who is performing this flow"
  role: "e.g., Admin, Customer, Merchant"
  permissions: ["required permissions"]

entry_points:
  - "How user starts this flow (URL, notification, etc.)"

preconditions:
  - "System state required before flow starts"

flow_steps:
  - step_id: "step-1"
    name: "Step name"
    description: "What happens"
    ui_elements: ["buttons", "forms", "modals"]
    api_calls: ["GET /api/...", "POST /api/..."]
    validations: ["client-side", "server-side"]
    expected_outcome: "Result of this step"
    error_scenarios: ["what can go wrong"]

postconditions:
  - "System state after flow completes"

alternative_flows:
  - name: "Error recovery"
    trigger: "Error condition"
    steps: [...]
```

### Flow Generation Rules

#### New Flow Creation

When story introduces new functionality:

1. Create flow from user perspective (not system perspective)
2. Map each acceptance criterion to flow steps
3. Include both happy path and key error paths
4. Reference UI components and API endpoints

#### Flow Update

When story modifies existing functionality:

1. Load existing flow from `application-flow/`
2. Identify affected steps from impact analysis
3. Update step descriptions, validations, outcomes
4. Add new steps if functionality expanded
5. Mark deprecated steps if functionality removed
6. Increment version number
7. Document changes in changelog

#### Flow Consolidation

When multiple stories affect same flow:

1. Merge changes from all stories
2. Resolve conflicts (newer story wins)
3. Ensure consistency across all steps
4. Update affected test matrix references

---

## Input Schema

```json
{
  "type": "object",
  "required": ["story_id", "classification_block"],
  "properties": {
    "story_id": { "type": "string" },
    "classification_block": {
      "type": "object",
      "description": "Output from requirement-ingestion skill"
    },
    "impact_analysis": {
      "type": "object",
      "description": "Output from impact-analysis skill"
    },
    "test_matrix": {
      "type": "object",
      "description": "Output from matrix-mapper skill"
    },
    "mode": {
      "type": "string",
      "enum": ["create", "update", "consolidate"],
      "default": "create"
    },
    "existing_flow_file": {
      "type": "string",
      "description": "Path to existing flow (for update/consolidate)"
    }
  }
}
```

## Output Schema

```json
{
  "type": "object",
  "required": ["story_id", "flows", "synthesis_summary"],
  "properties": {
    "story_id": { "type": "string" },
    "flows": {
      "type": "array",
      "items": {
        "type": "object",
        "properties": {
          "flow_id": { "type": "string" },
          "flow_name": { "type": "string" },
          "file_path": { "type": "string" },
          "version": { "type": "string" },
          "status": { "enum": ["created", "updated", "unchanged"] },
          "steps_count": { "type": "integer" },
          "affected_by_story": { "type": "boolean" }
        }
      }
    },
    "synthesis_summary": {
      "type": "object",
      "properties": {
        "flows_created": { "type": "integer" },
        "flows_updated": { "type": "integer" },
        "flows_unchanged": { "type": "integer" },
        "total_steps_documented": { "type": "integer" },
        "requirements_mapped": { "type": "integer" },
        "coverage_percentage": { "type": "number" }
      }
    }
  }
}
```

---

## Execution Steps

1. **Determine Mode:** Create, update, or consolidate based on inputs
2. **Load Context:** Read existing flows if updating/consolidating
3. **Map Requirements:** Link ACs to flow steps
4. **Generate Steps:** Create step-by-step documentation
5. **Add Metadata:** Include personas, preconditions, postconditions
6. **Link Tests:** Reference related test cases from matrix
7. **Write Files:** Save to `application-flow/<service>/business_user_flow_<service>.md`
8. **Update Index:** Maintain flow registry

---

## Tool Dependencies

- File System: Read/Write permissions for `application-flow/`
- Search: Find existing flow files

---

## Example Usage

```yaml
invocation:
  skill: flow-synthesizer
  input:
    story_id: "JIRA-1234"
    classification_block: { ... }
    impact_analysis: { ... }
    test_matrix: { ... }
    mode: "update"
    existing_flow_file: "application-flow/payment-service/business_user_flow_payment_service.md"
  output:
    flows:
      - flow_id: "payment-link-refund"
        flow_name: "Process Refund for Payment Link"
        file_path: "application-flow/payment-service/business_user_flow_payment_service.md"
        version: "2.1"
        status: "updated"
        steps_count: 8
        affected_by_story: true
    synthesis_summary:
      flows_updated: 1
      total_steps_documented: 8
      requirements_mapped: 4
      coverage_percentage: 1.0
```

---

## Output Format Specification

### Markdown Template

```markdown
# Business User Flow: <Flow Name>

## Metadata

- **Flow ID:** <flow_id>
- **Story:** <story_id>
- **Version:** <version>
- **Last Updated:** <timestamp>
- **Status:** <status>

## User Persona

- **Name:** <persona_name>
- **Role:** <role>
- **Permissions:** <permissions>

## Entry Points

1. <entry_point_1>
2. <entry_point_2>

## Preconditions

- <precondition_1>
- <precondition_2>

## Flow Steps

### Step 1: <Step Name>

**Description:** <what user does>
**UI Elements:** <buttons, forms>
**API Calls:** <endpoints called>
**Validations:** <checks performed>
**Expected Outcome:** <result>
**Error Scenarios:** <what can go wrong>

### Step 2: <Step Name>

...

## Postconditions

- <postcondition_1>

## Alternative Flows

### <Alternative Flow Name>

**Trigger:** <condition>
**Steps:**

1. <step>
2. <step>

## Related Test Cases

- <test_id>: <scenario>

## Change Log

| Version | Date       | Changes                       |
| ------- | ---------- | ----------------------------- |
| 2.1     | 2026-01-XX | Added refund step (JIRA-1234) |
```
