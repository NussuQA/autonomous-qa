---
name: business-flow-generation
description: Generate structured business user flows from analyzed codebase data
minimum_capability: structured_output_generation
---

# Business Flow Generation Skill

Generate comprehensive business user flows with acceptance criteria from analyzed repository data.

## Capabilities

- User flow identification and categorization
- Acceptance criteria extraction
- Business vs technical flow filtering
- Flow prioritization and organization

## Input Requirements

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `code_analysis_data` | object | ✅ | Results from code-analysis skill |
| `product_name` | string | ✅ | Product name for output file naming |
| `repository_name` | string | ✅ | Repository name for directory structure |

## Output Format

**File:** `<product_name>-business-user-flow.md`

### Structure

```markdown
# [Product Name] - Business User Flows

## Overview
- Total User Flows: [N]
- Total Acceptance Criteria: [N]
- Generated: [YYYY-MM-DD]

## User Flows

1. **[Flow Name]** ([N] criteria): [description]
2. **[Flow Name]** ([N] criteria): [description]
...

## Flow Categories

### [Category Name]
- Flow [Number]: [Flow Name]
- Flow [Number]: [Flow Name]

## Appendix: Flow Details

### [Flow Name]
**Criteria:**
1. [Criterion 1]
2. [Criterion 2]
...
```

## Flow Identification Rules

### ✅ Include These

| Type | Examples |
|------|----------|
| End-user features | Login, Checkout, Profile management |
| Admin operations | User management, Configuration, Reporting |
| Business workflows | Order processing, Payment handling, Approval flows |
| External integrations | Webhooks, API callbacks, Third-party sync |
| Multi-step processes | Onboarding, Checkout funnel, Content publishing |

### ❌ Exclude These

| Type | Examples |
|------|----------|
| Technical infrastructure | Database migrations, Logging setup, Monitoring |
| Code maintenance | Linting, Code formatting, CI/CD pipelines |
| Internal tooling | Developer scripts, Build processes |
| Framework mechanics | Route registration, Middleware setup |

## Acceptance Criteria Guidelines

### Counting Rules

1. **Count distinct behaviors**, not implementation steps
2. **Each criterion** should be independently verifiable
3. **Group related variations** under one criterion when possible

### Examples

**Good:**
```
User Login (4 criteria): valid credentials, invalid password, locked account, password reset
```

**Too Detailed:**
```
User Login (12 criteria): enter username, enter password, click login, wait for response...
```

**Too Vague:**
```
User Login (1 criteria): login works
```

## Flow Organization

### Priority Order

1. **Core user journeys** (highest business value)
2. **Authentication/Authorization**
3. **Primary business features**
4. **Administrative functions**
5. **Edge cases and error handling**

### Categorization Options

- By **User Type** (Customer, Admin, Guest)
- By **Business Domain** (Payments, Inventory, Reporting)
- By **Frequency** (Core, Common, Rare)
- By **Complexity** (Simple, Moderate, Complex)

## Generation Process

### Step 1: Extract Raw Flows

From code analysis results, identify all user-facing features:
- API endpoints → User actions
- UI components → User interactions
- Business logic → User outcomes
- Data models → User data operations

### Step 2: Filter and Validate

Apply inclusion/exclusion rules:
- Remove technical-only flows
- Verify business value
- Check for duplicates

### Step 3: Enrich with Criteria

For each flow:
- Identify success cases
- Identify failure cases
- Identify edge cases
- Count total criteria

### Step 4: Organize and Format

- Apply priority ordering
- Group into categories
- Generate final markdown

## Quality Criteria

| Check | Description |
|-------|-------------|
| Completeness | All user-visible features included |
| Distinctness | Flows don't overlap significantly |
| Accuracy | Criteria counts reflect actual code |
| Relevance | No technical/internal flows included |
| Clarity | Flow names are business-oriented |
| Verifiability | Each criterion can be tested |

## Example Output

```markdown
# Payment Gateway - Business User Flows

## Overview
- Total User Flows: 8
- Total Acceptance Criteria: 32
- Generated: 2026-04-23

## User Flows

1. **User Authentication** (4 criteria): login, logout, password reset, session management
2. **Payment Processing** (6 criteria): card payment, bank transfer, void/refund, partial refund, retry logic, webhook handling
3. **Merchant Onboarding** (5 criteria): account creation, KYC verification, API key generation, webhook setup, document upload
4. **Transaction Management** (5 criteria): view history, filter/search, export, dispute initiation, status tracking
5. **Refund Operations** (4 criteria): full refund, partial refund, refund reversal, bulk refund
6. **Admin Dashboard** (3 criteria): system overview, merchant management, transaction monitoring
7. **Webhook Integration** (3 criteria): endpoint configuration, event subscription, delivery retry
8. **Reporting & Analytics** (2 criteria): transaction reports, settlement summaries
```
