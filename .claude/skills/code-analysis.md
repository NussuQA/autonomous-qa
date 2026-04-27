---
name: code-analysis
description: Analyze source code repositories to extract business logic, user flows, and data dimensions
minimum_capability: full_repository_read_large_context
---

# Code Analysis Skill

Analyze a GitHub repository's product code and extract comprehensive business user flows with acceptance criteria counts and test data dimensions.

## Capabilities

- Full codebase scanning (all LOC)
- Business logic extraction
- User flow identification
- Test dimension discovery
- Multi-dimensional data analysis

## Input Requirements

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `repository_url` | string | ✅ | GitHub repository URL to analyze |
| `product_name` | string | ✅ | Product identifier for output files |
| `scope_directories` | string[] | ❌ | Directories to scan (default: app/, src/, config/, internal/) |

## Output Artifacts

- Business user flows list
- Combination test matrix with coverage guidance

## Usage

```yaml
skill: code-analysis
inputs:
  repository_url: "https://github.com/example/payment-gateway"
  product_name: "payment_gateway"
```

## Analysis Process

### Step 1: Repository Scanning

**⚠️ Mandatory: Always use the full LOC (lines of code) of the product repository.**

- **Scope:** Include **all** product source code in the defined scope
- **How:** Read or systematically load all relevant source files (controllers, services, models, routes, config, etc.)
- **Why:** Full-LOC analysis yields complete and accurate flows

Scan the following:
- Source code (controllers, services, components, routes)
- API endpoints and their handlers
- UI components and user interactions
- Business logic and workflows
- Data models and entities
- Authentication/authorization flows
- Configuration files

### Step 2: User Flow Identification

For each distinct user-facing feature or workflow, create a numbered entry with:

**Format:**
```
[Number]. [Flow Name] ([N] criteria): [brief description of main sub-features/behaviors]
```

**Guidelines:**
- Each flow represents a complete user outcome
- Count the acceptance criteria (sub-features/behaviors that prove the flow works)
- List key criteria as comma-separated items after the count
- Focus on **business functionality** visible to end users
- Group related features logically

### Step 3: Test Dimension Discovery

For flows involving complex data combinations, identify test dimensions **specific to the product domain**.

**Discovery Questions:**

1. **"What types of USERS/ACTORS interact with the system?"**
   - Look for: roles, permission levels, account types, user tiers, personas

2. **"What types of DATA/ENTITIES does the system process?"**
   - Look for: data types, entity categories, file formats, content types

3. **"What OPERATIONS/ACTIONS can be performed?"**
   - Look for: CRUD operations, workflow actions, transaction types

4. **"How can data be INPUT/RECEIVED?"**
   - Look for: input methods, upload types, integration sources

5. **"What STATES/STATUSES can entities have?"**
   - Look for: lifecycle states, workflow statuses, approval stages

6. **"What VALUE RANGES or CATEGORIES exist?"**
   - Look for: size limits, amount brackets, priority levels

7. **"How is ACCESS/SECURITY controlled?"**
   - Look for: authentication methods, authorization levels

8. **"What CONFIGURATIONS/OPTIONS affect behavior?"**
   - Look for: feature flags, modes, environments, regional settings

### Step 4: Dimension Documentation

For each dimension found, document:

**Format:**
```
## combination test matrix
1. **[Dimension Name] Coverage** ([N] types):
   - value1, value2, value3, ...
   - [How to analyze/map this dimension in tests]
   - [What gaps to identify for this dimension]
```

**Required per dimension:**
- ✅ **Values** – The actual variations found in the codebase
- ✅ **Analysis guidance** – How to map/verify this dimension in test execution
- ✅ **Gap identification** – What to flag if this dimension is missing or untested

## Code Location Mapping

| Code Location | What to Extract | Example |
|---------------|-----------------|---------|
| **Enums/Constants** | Direct dimension values | `enum TransactionType { SALE, VOID }` |
| **Type Definitions** | Field types and unions | `type Payment = 'card' \| 'bank'` |
| **Validation Schemas** | Allowed values and ranges | `status: z.enum(['pending', 'approved'])` |
| **Database Models** | Field constraints | `status ENUM('active', 'inactive')` |
| **Switch/Case Logic** | Operation variations | `switch(type) { case 'CREATE': ... }` |
| **Config Files** | Feature flags, modes | `{ "tiers": ["free", "pro"] }` |
| **API Routes** | Endpoint parameters | `POST /orders/:type` |
| **Form/UI Components** | Dropdown options | `<select><option>Draft</option></select>` |
| **Test Fixtures** | Real data examples | `{ "user_type": "premium" }` |
| **Business Logic** | Conditional branches | `if (tier === 'enterprise') { ... }` |

## Quality Checklist

- ✅ Full LOC used for analysis
- ✅ All user-visible features included
- ✅ Flows are distinct and non-overlapping
- ✅ Acceptance criteria counts are accurate
- ✅ No technical/internal flows (DB migrations, logging)
- ✅ Test dimensions reflect actual code variations
- ✅ Each dimension includes analysis guidance
- ✅ Each dimension includes gap identification
