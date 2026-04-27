---
name: output-management
description: Manage output file generation, naming conventions, and directory structure
minimum_capability: file_operations
---

# Output Management Skill

Manage the generation, naming, and organization of analysis output files.

## Capabilities

- Directory structure creation
- File naming convention enforcement
- Multiple output location handling
- Versioning and timestamping

## Input Requirements

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `product_name` | string | ✅ | Product name for file naming |
| `repository_name` | string | ✅ | Repository name for directory structure |
| `business_flow_content` | string | ✅ | Content for business user flow file |
| `test_matrix_content` | string | ✅ | Content for test matrix file |
| `create_timestamped_copy` | boolean | ❌ | Also create in reports/ folder (default: false) |

## Directory Structure

### Primary Location (Required)

```
application-flow/
└── <repository_name>/
    ├── <product_name>-business-user-flow.md
    └── <product_name>-test-matrix.md
```

### Optional Timestamped Copy

```
reports/
└── yyyymmdd_hhMMss/
    ├── <product_name>-business-user-flow.md
    └── <product_name>-test-matrix.md
```

## File Naming Conventions

### Business User Flow File
```
<product_name>-business-user-flow.md
```

Examples:
- `payment-gateway-business-user-flow.md`
- `inventory-system-business-user-flow.md`
- `core-business-user-flow.md`

### Test Matrix File
```
<product_name>-test-matrix.md
```

Examples:
- `payment-gateway-test-matrix.md`
- `inventory-system-test-matrix.md`
- `core-test-matrix.md`

## File Structure Templates

### Business User Flow File

```markdown
# [Product Name] - Business User Flows

## Overview
- Total User Flows: [N]
- Total Acceptance Criteria: [N]
- Generated: [YYYY-MM-DD]
- Source Repository: [REPO_URL]

## User Flows

1. [Flow Name] ([N] criteria): [description]
2. [Flow Name] ([N] criteria): [description]
...
```

### Test Matrix File

```markdown
# [Product Name] - Test Matrix

## Overview
- Total Dimensions: [N]
- Total Variations: [N]
- Generated: [YYYY-MM-DD]
- Source Repository: [REPO_URL]

## Combination Test Matrix

1. **[Dimension Name] Coverage** ([N] types):
   - [values...]
   - [Analysis guidance]
   - [Gap identification]
...
```

## Generation Process

### Step 1: Validate Inputs

Check required parameters:
- ✅ `product_name` is provided
- ✅ `repository_name` is provided
- ✅ Content is non-empty
- ✅ Content follows expected format

### Step 2: Create Directory Structure

```bash
mkdir -p application-flow/<repository_name>
```

### Step 3: Generate Primary Files

Write files to primary location:
- `application-flow/<repository_name>/<product_name>-business-user-flow.md`
- `application-flow/<repository_name>/<product_name>-test-matrix.md`

### Step 4: Optional Timestamped Copy

If `create_timestamped_copy` is true:

1. Generate timestamp: `yyyymmdd_hhMMss`
2. Create directory: `reports/yyyymmdd_hhMMss/`
3. Write copies with same filenames

## Timestamp Format

### Format
```
yyyymmdd_hhMMss
```

Where:
- `yyyy` = 4-digit year (e.g., 2026)
- `mm` = 2-digit month (01-12)
- `dd` = 2-digit day (01-31)
- `hh` = 2-digit hour (00-23)
- `MM` = 2-digit minute (00-59)
- `ss` = 2-digit second (00-59)

### Example
```
20260319_143052  // March 19, 2026, 14:30:52
```

## Validation Rules

### Product Name
- Lowercase with hyphens
- No spaces
- Alphanumeric only (plus hyphens)
- Max 50 characters

### Repository Name
- Matches GitHub repo name
- Used as directory name
- Lowercase with hyphens/underscores

### File Content
- Valid markdown
- Required headers present
- Non-empty flow/matrix sections
- Proper formatting

## Error Handling

| Error | Resolution |
|-------|------------|
| Directory creation fails | Check permissions, retry |
| File write fails | Check disk space, permissions |
| Invalid naming | Sanitize or reject |
| Missing content | Return error, don't create empty files |
| Duplicate files | Overwrite with warning |

## Integration with Other Skills

### Input From
- `code-analysis` - Raw analysis data
- `business-flow-generation` - Formatted flow content
- `test-matrix-generation` - Formatted matrix content

### Output To
- File system - Actual markdown files
- Reporting tools - For coverage analysis

## Quality Checklist

- ✅ Files created in correct locations
- ✅ Naming conventions followed
- ✅ Content properly formatted
- ✅ Timestamps accurate (if used)
- ✅ Directories created as needed
- ✅ No orphaned files
- ✅ Consistent structure across products
