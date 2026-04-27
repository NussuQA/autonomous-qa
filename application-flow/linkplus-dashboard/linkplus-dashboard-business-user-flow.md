# LinkPlus Dashboard - Business User Flows

## Overview
- **Total User Flows:** 12
- **Total Acceptance Criteria:** 58
- **Generated:** 2026-01-23
- **Source Repository:** /Users/taweesak/Github_OmisePayments/linkplus-dashboard

## User Flows

1. **User Authentication & Session Management** (7 criteria): login with credentials, forgot password, reset password, session validation, role-based access control, invitation acceptance, password change

2. **Payment Links Overview & Management** (6 criteria): view all payment links, search links by name, filter by status (paid/pending/expired), pagination, empty state handling, link list refresh

3. **Payment Link Creation** (5 criteria): create from template, select template type (base/NPA), configure link details, set amount and currency, set expiry date

4. **Payment Link Details & Management** (6 criteria): view link details, edit link, disable link (admin only), copy link URL, send link via email, view link status

5. **Payment Link Customer Checkout** (8 criteria): view payment page, select payment method (card/TrueMoney/PromptPay/Internet Banking/Installment), enter card details, process payment, view payment confirmation, mobile responsive checkout, view product details, view refund policy

6. **Template Management** (5 criteria): view templates, create base template, create NPA (save card) template, edit template, delete template

7. **User Onboarding** (4 criteria): complete company setup, configure branding, set up payment methods, finish onboarding flow

8. **Team Management** (5 criteria): view team members, invite team members, assign roles, remove team members, manage permissions

9. **Branding Configuration** (4 criteria): upload company logo, configure brand colors, customize payment page appearance, preview branded experience

10. **Payment Methods Configuration** (4 criteria): view available payment methods, enable/disable payment methods, configure installment options, set up payment method credentials

11. **API Keys & Webhooks Management** (4 criteria): generate API keys, view API credentials, configure webhook endpoints, manage webhook events

12. **Settings & Account Management** (4 criteria): configure return URLs, update company settings, manage API configurations, access control settings

---

## Flow Categories

### By User Role

**Company Admin (COMM):**
- Flows 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12 (All flows)

**Store Manager (STOREM):**
- Flows 1, 2, 3, 4, 5, 6, 7, 8, 9, 12

**Link Generator (LINKG):**
- Flows 1, 2, 3, 4, 5, 7

**Template Creator (TEMC):**
- Flows 1, 2, 5, 6, 7

**Viewer (VIEWER):**
- Flows 1, 2, 5, 7

### By Business Domain

**Payment Processing:**
- Flow 2: Payment Links Overview & Management
- Flow 3: Payment Link Creation
- Flow 4: Payment Link Details & Management
- Flow 5: Payment Link Customer Checkout

**Template Management:**
- Flow 6: Template Management

**User & Access Management:**
- Flow 1: User Authentication & Session Management
- Flow 7: User Onboarding
- Flow 8: Team Management

**Configuration & Settings:**
- Flow 9: Branding Configuration
- Flow 10: Payment Methods Configuration
- Flow 11: API Keys & Webhooks Management
- Flow 12: Settings & Account Management

---

## Appendix: Flow Details

### 1. User Authentication & Session Management

**Acceptance Criteria:**
1. User can login with valid email and password
2. User can request forgot password email
3. User can reset password using token from email
4. Session is validated on each protected page access
5. Role-based access control restricts feature access
6. New team members can accept invitation and create password
7. User can change password from settings

### 2. Payment Links Overview & Management

**Acceptance Criteria:**
1. User can view list of all created payment links
2. User can search links by name or description
3. User can filter links by status: paid, pending, expired
4. Pagination works correctly for large link lists
5. Empty state is shown when no links exist
6. Link list can be refreshed to get latest data

### 3. Payment Link Creation

**Acceptance Criteria:**
1. User can create a new payment link from template
2. User can select template type: base or NPA (save card)
3. User can configure link details (name, description)
4. User can set amount and currency
5. User can set optional expiry date for the link

### 4. Payment Link Details & Management

**Acceptance Criteria:**
1. User can view detailed information about a specific link
2. User can edit link details before payment received
3. Admin can disable/deactivate a link
4. User can copy link URL to clipboard
5. User can send link via email to customer
6. Link status is clearly displayed (pending/paid/expired)

### 5. Payment Link Customer Checkout

**Acceptance Criteria:**
1. Customer can view payment page with product details
2. Customer can select from available payment methods
3. Customer can enter credit card details securely
4. Payment is processed and confirmation shown
5. Payment page is responsive on mobile devices
6. Customer can view product/service details
7. Customer can view refund policy before payment
8. Payment methods include: Card, TrueMoney Wallet, PromptPay, Internet Banking, Installment

### 6. Template Management

**Acceptance Criteria:**
1. User can view list of available templates
2. User can create a new base template
3. User can create a new NPA (save card) template
4. User can edit existing template details
5. User can delete templates they have permission to delete

### 7. User Onboarding

**Acceptance Criteria:**
1. New user completes company information setup
2. User configures branding (logo, colors)
3. User sets up available payment methods
4. Onboarding flow guides user through 3 steps

### 8. Team Management

**Acceptance Criteria:**
1. Admin/Manager can view all team members
2. Admin can invite new team members via email
3. Admin can assign roles: Admin, Manager, Link Generator, Template Creator, Viewer
4. Admin can remove team members
5. Permissions are correctly enforced based on roles

### 9. Branding Configuration

**Acceptance Criteria:**
1. User can upload company logo
2. User can configure primary brand color
3. User can customize payment page appearance
4. Preview shows how branded payment page will look

### 10. Payment Methods Configuration

**Acceptance Criteria:**
1. User can view all available payment methods
2. User can enable or disable specific payment methods
3. User can configure installment payment options
4. User can set up required credentials for each method

### 11. API Keys & Webhooks Management

**Acceptance Criteria:**
1. Admin can generate new API keys
2. Admin can view and copy API credentials
3. Admin can configure webhook endpoint URLs
4. Admin can select which events trigger webhooks

### 12. Settings & Account Management

**Acceptance Criteria:**
1. User can configure return URLs for successful payments
2. User can update company information
3. User can manage API-related configurations
4. Access control settings are properly enforced
