---
name: test-matrix-generation
description: Generate combination test matrices with coverage analysis guidance from discovered test dimensions
minimum_capability: structured_output_generation
---

# Test Matrix Generation Skill

Generate comprehensive combination test matrices with coverage analysis guidance from discovered test dimensions.

## Capabilities

- Multi-dimensional test matrix construction
- Coverage analysis guidance generation
- Gap identification instructions
- Domain-specific dimension mapping

## Input Requirements

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `dimensions` | object[] | ✅ | Test dimensions discovered from code analysis |
| `product_name` | string | ✅ | Product name for output file naming |
| `repository_name` | string | ✅ | Repository name for directory structure |
| `business_flows` | object | ❌ | Related business flows for context |

## Output Format

**File:** `<product_name>-test-matrix.md`

### Structure

```markdown
# [Product Name] - Test Matrix

## Overview
- Total Dimensions: [N]
- Total Variations: [N]
- Generated: [YYYY-MM-DD]

## Combination Test Matrix

### 1. [Dimension Name] Coverage ([N] types)
- [value1], [value2], [value3], ...
- **Analysis:** How to map/verify this dimension in test execution
- **Gap Identification:** What to flag if this dimension is missing or untested

### 2. [Dimension Name] Coverage ([N] types)
...

## Coverage Summary

| Dimension | Variations | Criticality | Testing Priority |
|-----------|------------|-------------|------------------|
| [Name] | [N] | High/Med/Low | P0/P1/P2 |

## Cross-Dimension Combinations

### High-Priority Combinations
1. [Dim1] × [Dim2] × [Dim3] = [N] combinations
   - Focus: [business scenario]
   - Risk: [if not tested]

## Gap Analysis Template

When reviewing test coverage against this matrix:

### ✅ Verified Coverage
- [ ] All dimension variations have test data
- [ ] Each variation has assertion validation
- [ ] Cross-dimension combinations tested

### ⚠️ Gap Flags
- [ ] Missing dimension variations
- [ ] Variations without specific assertions
- [ ] Untested cross-dimension combinations
- [ ] Edge cases not covered

## Appendix: Dimension Sources

| Dimension | Source File | Line Number |
|-----------|-------------|-------------|
| [Name] | [path] | [line] |
```

## Dimension Documentation Format

Each dimension must include:

### Required Elements

1. **Dimension Name** - Clear, business-oriented name
2. **Variation Count** - Number of distinct values
3. **Values List** - All variations found in code
4. **Analysis Guidance** - How to verify in tests
5. **Gap Identification** - What to flag if missing

### Template

```
### [N]. [Dimension Name] Coverage ([X] types)
- [value1], [value2], [value3], ...
- **Analysis:** [Specific instructions for mapping this dimension to test execution]
- **Gap Identification:** [What to flag if this dimension is missing or untested]
```

## Analysis Guidance Patterns

### User/Actor Dimensions
```
**Analysis:** Map each [user type] to actual test execution scenarios
**Gap Identification:** Identify [user types] that exist in test setup but lack specific validation logic
```

### Data/Entity Dimensions
```
**Analysis:** Map each [data type] to test methods that execute with that data
**Gap Identification:** Flag [data types] that have fixture data but no specific assertion/validation
```

### Operation/Action Dimensions
```
**Analysis:** Analyze if each [operation type] has dedicated test validation
**Gap Identification:** Identify [operation types] missing in test scenarios
```

### Input/Method Dimensions
```
**Analysis:** Check if [input variations] are tested with proper validation
**Gap Identification:** Flag [input types] that lack specific testing
```

### Status/State Dimensions
```
**Analysis:** Map [status/state] scenarios to test validation
**Gap Identification:** Flag [status/states] that lack dedicated testing
```

### Value/Range Dimensions
```
**Analysis:** Verify test data covers all [range categories]
**Gap Identification:** Identify missing [range] boundary testing
```

## Criticality Assessment

### High Criticality
- Core business functionality
- High-risk failure scenarios
- Regulatory compliance requirements
- Revenue-impacting features

### Medium Criticality
- Common user scenarios
- Standard operations
- Secondary features

### Low Criticality
- Edge cases
- Rare scenarios
- Nice-to-have features

## Combination Testing Strategy

### Pairwise Testing
For N dimensions, test all pairs of variations:
- Reduces test count from O(N^n) to O(N^2)
- Catches most interaction bugs
- Good for: 5+ dimensions

### Full Combination Testing
Test all possible combinations:
- Complete coverage
- Highest confidence
- Good for: 2-4 dimensions, critical features

### Risk-Based Selection
Test combinations based on:
- Business criticality
- Historical defect density
- Complexity of interactions
- User frequency

## Domain Examples

### Payment System

```markdown
### 1. User Type Coverage (3 types)
- superAdmin, manager, merchant_admin
- **Analysis:** Map each user type to actual test execution permissions
- **Gap Identification:** Identify user types with UI access but no permission validation tests

### 2. Card Type Coverage (5 types)
- Visa, MasterCard, AMEX, Discover, JCB
- **Analysis:** Map each card type to actual test methods that process that card
- **Gap Identification:** Flag card types that have test data but no specific assertion logic

### 3. Transaction Type Coverage (6 types)
- Sale, AuthOnly, Credit, Void, Validation, Batch
- **Analysis:** Analyze if each transaction type has dedicated test validation
- **Gap Identification:** Identify transaction types missing in test scenarios

### 4. Entry Method Coverage (2 types)
- Swiped, Key Entered
- **Analysis:** Check if both entry methods are tested with proper validation
- **Gap Identification:** Flag entry methods that lack specific testing

### 5. Amount Categories Coverage (3 categories)
- Low ($0.01-$9.99), Medium ($10.00-$999.99), High ($1000+)
- **Analysis:** Verify test data covers all amount ranges
- **Gap Identification:** Identify missing amount boundary testing
```

### E-Commerce Platform

```markdown
### 1. User Type Coverage (3 types)
- Guest, Member, Admin
- **Analysis:** Map each user type to actual test execution flows
- **Gap Identification:** Identify user types with access but no feature-specific validation

### 2. Product Category Coverage (4 types)
- Physical, Digital, Subscription, Service
- **Analysis:** Map each category to test methods that handle that product type
- **Gap Identification:** Flag product types with data but no specific fulfillment testing

### 3. Order Status Coverage (5 states)
- Pending, Processing, Shipped, Delivered, Cancelled
- **Analysis:** Map status transitions to test validation
- **Gap Identification:** Flag statuses that lack transition testing

### 4. Payment Method Coverage (4 types)
- Credit Card, PayPal, Bank Transfer, Digital Wallet
- **Analysis:** Check if all payment methods are tested with proper validation
- **Gap Identification:** Flag payment methods that lack specific testing
```

## Quality Criteria

| Check | Description |
|-------|-------------|
| Completeness | All dimensions from code are documented |
| Accuracy | Values match actual code variations |
| Actionability | Analysis guidance is specific and testable |
| Gap Awareness | Clear identification of what to flag |
| Consistency | Format is uniform across all dimensions |
| Coverage | Cross-dimension combinations considered |
