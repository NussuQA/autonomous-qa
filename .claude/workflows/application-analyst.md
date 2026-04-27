---
name: product-analyst
description: Analyze a GitHub repository and generate comprehensive business user flows and test matrices
recommended_model:
  - claude-sonnet-4-6
minimum_capability: full_repository_read_large_context
agents:
  - repository-analyzer
  - application-analyst
---

# Business Analyst Workflow

Analyze a GitHub repository's product code and generate comprehensive business user flows with acceptance criteria counts and test data dimensions.

## Workflow Overview

This workflow orchestrates two specialized agents:

1. **Repository Analyzer Agent** - Performs deep code analysis
2. **Business Analyst Agent** - Generates business documentation

## Quick Start

### Required Parameters

| Parameter | Type | Description |
|-----------|------|-------------|
| `repository_url` | string | GitHub repository URL to analyze |
| `product_name` | string | Product identifier for output files |

### Optional Parameters

| Parameter | Type | Default | Description |
|-----------|------|---------|-------------|
| `repository_name` | string | `product_name` | Repository name for directory structure |
| `create_timestamped_copy` | boolean | `false` | Also save to `reports/yyyymmdd_hhMMss/` |
| `scope_directories` | string[] | `['app/', 'src/', 'config/', 'internal/']` | Directories to scan |

## Execution Flow

```
┌─────────────────────────────────────────────────────────────┐
│  STEP 1: Repository Analysis                                │
│  Agent: repository-analyzer                                 │
│  Skill: code-analysis                                       │
│                                                             │
│  Input:  repository_url, scope_directories                  │
│  Output: analysis_results (flows, dimensions, sources)      │
└─────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────┐
│  STEP 2: Documentation Generation                           │
│  Agent: business-analyst                                    │
│  Skills: business-flow-generation, test-matrix-generation,  │
│          output-management                                  │
│                                                             │
│  Input:  analysis_results, product_name, repository_name    │
│  Output: business-user-flow.md, test-matrix.md              │
└─────────────────────────────────────────────────────────────┘
```

## Output Files

### Primary Location (Required)

```
application-flow/<repository_name>/
├── <product_name>-business-user-flow.md
└── <product_name>-test-matrix.md
```

### Optional Timestamped Copy

```
reports/yyyymmdd_hhMMss/
├── <product_name>-business-user-flow.md
└── <product_name>-test-matrix.md
```

## Example Usage

### Basic Usage

```yaml
workflow: application-analyst
inputs:
  repository_url: "https://github.com/example/payment-gateway"
  product_name: "payment_gateway"
```

### Full Configuration

```yaml
workflow: application-analyst
inputs:
  repository_url: "https://github.com/example/payment-gateway"
  product_name: "payment_gateway"
  repository_name: "payment-gateway"
  create_timestamped_copy: true
  scope_directories:
    - "app/"
    - "config/"
    - "src/"
```

## Output Examples

### Business User Flow File

**Path:** `application-flow/payment-gateway/payment_gateway-business-user-flow.md`

```markdown
# Payment Gateway - Business User Flows

## Overview
- Total User Flows: 8
- Total Acceptance Criteria: 32
- Generated: 2026-04-23
- Source Repository: https://github.com/example/payment-gateway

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

### Test Matrix File

**Path:** `application-flow/payment-gateway/payment_gateway-test-matrix.md`

```markdown
# Payment Gateway - Test Matrix

## Overview
- Total Dimensions: 7
- Total Variations: 23
- Generated: 2026-04-23
- Source Repository: https://github.com/example/payment-gateway

## Combination Test Matrix

1. **User Type Coverage** (3 types):
   - superAdmin, manager, merchant_admin
   - Map each user type to actual test execution
   - Identify user types that exist in setup but lack specific validation

2. **Card Type Coverage** (5 types):
   - Visa, MasterCard, AMEX, Discover, JCB
   - Map each card type to actual test methods that execute with that data
   - Flag card types that have data but no specific assertion/validation logic

3. **Transaction Type Coverage** (6 types):
   - Sale, AuthOnly, Credit, Void, Validation, Batch
   - Analyze if each transaction type has dedicated test validation
   - Identify transaction types missing in test scenarios

4. **Entry Method Coverage** (2 types):
   - Swiped, Key Entered
   - Check if both entry methods are tested with proper validation
   - Flag entry methods that lack specific testing

5. **Amount Categories Coverage** (3 categories):
   - Low ($0.01-$9.99), Medium ($10.00-$999.99), High ($1000+)
   - Verify test data covers all amount ranges
   - Identify missing amount boundary testing

6. **Customer Status Coverage** (4 states):
   - New, Existing, Saved, Recurring
   - Map customer status scenarios to test validation
   - Flag customer states that lack dedicated testing

7. **Authentication Level Coverage** (3 levels):
   - Basic, Multi-Factor, Token-based
   - Analyze authentication scenarios in test execution
   - Identify authentication levels missing validation
```

## Domain-Specific Examples

### E-Commerce Platform

**Flows:**
- User Registration & Profile Management
- Product Catalog Browsing
- Shopping Cart Operations
- Checkout Process
- Order Management
- Payment Processing
- Shipping & Delivery Tracking
- Returns & Refunds
- Admin Product Management
- Reporting & Analytics

**Dimensions:**
- User Type (Guest, Member, Admin)
- Product Category (Physical, Digital, Subscription)
- Order Status (Pending, Processing, Shipped, Delivered, Cancelled)
- Payment Method (Credit Card, PayPal, Bank Transfer, Digital Wallet)
- Shipping Method (Standard, Express, Overnight)

### Inventory System

**Flows:**
- User Authentication & Authorization
- Inventory Item Management
- Stock Movement Processing
- Stock Level Monitoring
- Supplier Management
- Purchase Order Management
- Reporting & Analytics

**Dimensions:**
- User Role (warehouse_manager, staff, auditor)
- Movement Type (Receipt, Issue, Transfer, Adjustment)
- Location Type (Warehouse, Store)
- Quantity Range (Small, Medium, Large)
- Item Category (Raw Material, Finished Goods, Supplies)

## Tips for Best Results

1. **Full Codebase Analysis**
   - Ensure the repository-analyzer scans all relevant directories
   - Don't limit to just routes or controllers
   - Include configuration and business logic files

2. **Accurate Naming**
   - Use consistent `product_name` and `repository_name`
   - Follow lowercase-with-hyphens convention
   - Match repository name to GitHub repo name

3. **Review Generated Content**
   - Verify all user-visible features are included
   - Check that criteria counts are accurate
   - Ensure test dimensions match actual code

4. **Iterate if Needed**
   - If flows are missing, adjust scope_directories
   - If dimensions are incomplete, check source file coverage
   - Re-run with different parameters if needed

## Quality Checklist

### Repository Analysis
- ✅ Full LOC used (all relevant directories scanned)
- ✅ All source file types included
- ✅ Business logic properly extracted

### Business Flow File
- ✅ All user-visible features included
- ✅ Flows are distinct and non-overlapping
- ✅ Acceptance criteria counts are accurate
- ✅ No technical/internal flows (DB migrations, logging, etc.)

### Test Matrix File
- ✅ Test dimensions reflect actual code variations (not assumptions)
- ✅ Each dimension includes analysis guidance
- ✅ Each dimension includes gap identification
- ✅ Format matches example structure

## Troubleshooting

### Missing Flows
- Check `scope_directories` includes all relevant directories
- Verify the repository-analyzer had full access
- Review source files for features that may have been missed

### Incorrect Dimensions
- Verify the code-analysis skill found all enums/constants
- Check type definitions and validation schemas
- Review database models for field constraints

### File Generation Issues
- Ensure write permissions for `application-flow/` directory
- Check disk space availability
- Verify `product_name` and `repository_name` are valid

## Related Resources

- **Skills:**
  - `code-analysis` - Core analysis capabilities
  - `business-flow-generation` - Flow documentation
  - `test-matrix-generation` - Matrix documentation
  - `output-management` - File organization

- **Agents:**
  - `repository-analyzer` - Code analysis specialist
  - `business-analyst` - Documentation specialist
