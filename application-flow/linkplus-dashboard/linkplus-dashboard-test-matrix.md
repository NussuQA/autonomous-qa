# LinkPlus Dashboard - Test Matrix

## Overview
- **Total Dimensions:** 9
- **Total Variations:** 31
- **Generated:** 2026-01-23
- **Source Repository:** /Users/taweesak/Github_OmisePayments/linkplus-dashboard

## Coverage Summary

| Dimension | Variations | Criticality | Testing Priority |
|-----------|------------|-------------|------------------|
| User Role | 5 | High | P0 |
| Link Status | 3 | High | P0 |
| Payment Method | 5 | High | P0 |
| Template Type | 2 | Medium | P1 |
| Language/Locale | 3 | Medium | P1 |
| Review Status | 4 | Medium | P1 |
| Feature Flag | 5 | Low | P2 |
| Installment Type | 2 | Medium | P1 |
| Amount Range | 3 | Medium | P1 |

---

## Combination Test Matrix

### 1. **User Role Coverage** (5 types)
- **Values:** admin (COMM), store manager (STOREM), link generator (LINKG), template creator (TEMC), viewer (VIEWER)
- **Analysis:** Map each user role to actual test execution permissions
  - Verify role-based access control on each protected page
  - Test CRUD operations based on role permissions
  - Validate UI elements show/hide based on role
- **Gap Identification:** 
  - Identify roles that can access pages but lack specific action permissions
  - Flag roles with partial access that should have full access
  - Check for roles missing in test scenarios (e.g., only testing admin role)

**Source Files:**
- `utils/roles.js:1-11`
- `contexts/Authorization.js:1-119`

---

### 2. **Link Status Coverage** (3 types)
- **Values:** pending, paid, expired
- **Analysis:** Map each status to test scenarios
  - Verify correct status display in link list
  - Test status-based filtering functionality
  - Validate status transitions (pending → paid)
  - Check actions available per status (edit only when pending)
- **Gap Identification:**
  - Flag status values that exist in code but lack specific test validation
  - Identify missing status transition tests
  - Check for expired status handling in payment flow

**Source Files:**
- `contexts/Template.js:16-20`

---

### 3. **Payment Method Coverage** (5 types)
- **Values:** Card, TrueMoney Wallet, PromptPay, Internet Banking, Installment
- **Analysis:** Map each payment method to test execution
  - Verify payment method selection UI renders correctly
  - Test payment form validation per method
  - Validate payment processing for each method
  - Check mobile responsiveness for each payment flow
- **Gap Identification:**
  - Flag payment methods with UI but no processing tests
  - Identify methods missing error handling validation
  - Check for incomplete payment method configurations

**Source Files:**
- `pages/payment-link/[transaction_id].js:93-111`
- `components/paymentLink/PaymentMethodContents.js` (referenced)

---

### 4. **Template Type Coverage** (2 types)
- **Values:** base, npa (save card)
- **Analysis:** Verify both template types in creation flow
  - Test template selection dialog
  - Validate different fields/configurations per type
  - Check NPA-specific features (card saving)
- **Gap Identification:**
  - Flag if only one template type is tested
  - Identify missing NPA-specific validation tests
  - Check for template type persistence in saved links

**Source Files:**
- `components/smartLink/templete/TemplateConstants.js:1-15`
- `components/smartLink/templete/CreateTemplateDialog.js:8, 49-56`

---

### 5. **Language/Locale Coverage** (3 types)
- **Values:** Thai (th), English (en), Japanese (jp)
- **Analysis:** Map each language to test execution
  - Verify UI text translations render correctly
  - Test RTL/LTR layout handling
  - Validate date/number formatting per locale
  - Check error message translations
- **Gap Identification:**
  - Identify untranslated strings in non-English locales
  - Flag hardcoded text that should be localized
  - Check for missing locale-specific formatting

**Source Files:**
- `utils/enums.js:1-8`

---

### 6. **Review Status Coverage** (4 types)
- **Values:** initial, pending, approved, rejected
- **Analysis:** Map review status to approval workflows
  - Verify status display in admin interfaces
  - Test status transition permissions
  - Validate notifications on status changes
- **Gap Identification:**
  - Flag statuses missing in test data
  - Identify missing status transition tests
  - Check for rejected status handling and retry flows

**Source Files:**
- `utils/enums.js:14-19`

---

### 7. **Feature Flag Coverage** (5 types)
- **Values:** linkExpiryRequired, linkExpiryMaxDate, refundPolicyRequired, linkEmailHidden, npaHidden
- **Analysis:** Test feature flag-driven functionality
  - Verify features show/hide based on subdomain
  - Test form validation changes when flag enabled
  - Validate UI modifications per feature flag
- **Gap Identification:**
  - Identify feature flags never tested in any state
  - Flag missing tests for feature flag combinations
  - Check for hardcoded feature logic bypassing flags

**Source Files:**
- `config/features.js:1-19`

---

### 8. **Installment Type Coverage** (2 types)
- **Values:** merchant, customers
- **Analysis:** Map installment types to payment configuration
  - Verify installment options display correctly
  - Test interest calculation per type
  - Validate payment plan presentation
- **Gap Identification:**
  - Flag if only one installment type is tested
  - Identify missing interest calculation validations
  - Check for incomplete installment payment flows

**Source Files:**
- `utils/enums.js:10-13`

---

### 9. **Amount Range Coverage** (3 categories)
- **Values:** Small (< 1,000 THB), Medium (1,000 - 10,000 THB), Large (> 10,000 THB)
- **Analysis:** Verify behavior across amount ranges
  - Test amount validation and formatting
  - Validate currency display and conversion
  - Check installment availability based on amount
- **Gap Identification:**
  - Identify missing boundary value tests
  - Flag edge cases (0.01, 999,999.99)
  - Check for amount-based feature availability

**Source Files:**
- `pages/payment-link/[transaction_id].js:26-30`
- Various amount validation schemas

---

## Cross-Dimension Combinations

### High-Priority Combinations

#### 1. User Role × Link Status × Actions
**Combinations:** 5 roles × 3 statuses = 15 scenarios
- **Focus:** Verify correct actions available per role and status
- **Risk:** Users seeing actions they shouldn't have permission for
- **Test Examples:**
  - Admin can disable paid links
  - Viewer cannot edit any links
  - Link Generator can only edit own pending links

#### 2. Payment Method × Language × Device Type
**Combinations:** 5 methods × 3 languages × 2 devices = 30 scenarios
- **Focus:** Payment flow works across all methods, languages, and devices
- **Risk:** Payment failures on specific combinations
- **Test Examples:**
  - PromptPay on mobile in Thai
  - Card payment on desktop in Japanese
  - Installment options display correctly in English

#### 3. Template Type × User Role × Feature Flag
**Combinations:** 2 types × 5 roles × 2 relevant flags = 20 scenarios
- **Focus:** Template creation permissions with feature flags
- **Risk:** NPA template access when feature disabled
- **Test Examples:**
  - Only Admin can create NPA when npaHidden enabled
  - Template Creator can create base templates
  - Viewer cannot create any templates

### Medium-Priority Combinations

#### 4. Review Status × User Role
**Combinations:** 4 statuses × 2 admin roles = 8 scenarios
- **Focus:** Approval workflow permissions

#### 5. Installment Type × Amount Range
**Combinations:** 2 types × 3 ranges = 6 scenarios
- **Focus:** Installment availability and calculation

#### 6. Language × Feature Flag
**Combinations:** 3 languages × 5 flags = 15 scenarios
- **Focus:** Localized feature availability

---

## Gap Analysis Template

### ✅ Verified Coverage Checklist

- [ ] All 5 user roles have login/access tests
- [ ] All 3 link statuses have display/filter tests
- [ ] All 5 payment methods have UI and processing tests
- [ ] Both template types have creation tests
- [ ] All 3 languages have translation tests
- [ ] All 4 review statuses have workflow tests
- [ ] Feature flags are tested for enabled/disabled states
- [ ] Installment types have calculation tests
- [ ] Amount ranges have boundary tests

### ⚠️ Gap Flags

#### Critical Gaps (P0)
- [ ] **Role Permission Matrix:** Comprehensive test matrix of all actions × all roles
- [ ] **Payment Method End-to-End:** Full payment flow for each method
- [ ] **Link Status Transitions:** All valid state transitions tested

#### High Gaps (P1)
- [ ] **Multi-language Payment Flow:** Payment page in all supported languages
- [ ] **Template Type Permissions:** Who can create which template type
- [ ] **Feature Flag Combinations:** Multiple flags enabled simultaneously

#### Medium Gaps (P2)
- [ ] **Review Workflow:** Complete approval/rejection flow
- [ ] **Installment Calculations:** Interest and payment plan accuracy
- [ ] **Amount Edge Cases:** Boundary and extreme values

#### Low Gaps (P3)
- [ ] **Feature Flag Edge Cases:** All flags disabled, all enabled
- [ ] **Cross-browser Compatibility:** Payment methods across browsers
- [ ] **Mobile-specific Features:** Device-specific payment options

---

## Appendix: Dimension Sources

| Dimension | Source File | Line Numbers |
|-----------|-------------|--------------|
| User Role | `utils/roles.js` | 1-11 |
| User Role Logic | `contexts/Authorization.js` | 1-119 |
| Link Status | `contexts/Template.js` | 16-20 |
| Payment Methods | `pages/payment-link/[transaction_id].js` | 93-111 |
| Template Types | `components/smartLink/templete/TemplateConstants.js` | 1-15 |
| Languages | `utils/enums.js` | 1-8 |
| Review Status | `utils/enums.js` | 14-19 |
| Installment Types | `utils/enums.js` | 10-13 |
| Feature Flags | `config/features.js` | 1-19 |
| Amount Handling | `pages/payment-link/[transaction_id].js` | 26-30 |

---

## Testing Recommendations

### Priority 0 (Must Test)
1. Complete user role permission matrix
2. All payment method processing flows
3. Link status lifecycle transitions
4. Critical authentication flows

### Priority 1 (Should Test)
1. Multi-language support across all flows
2. Template creation permissions
3. Review/approval workflows
4. Feature flag-driven functionality

### Priority 2 (Nice to Test)
1. Installment calculation accuracy
2. Amount boundary values
3. Mobile-specific scenarios
4. Cross-browser compatibility

### Priority 3 (Test if Time)
1. Feature flag edge cases
2. Performance with large datasets
3. Accessibility compliance
4. Advanced search/filter combinations
