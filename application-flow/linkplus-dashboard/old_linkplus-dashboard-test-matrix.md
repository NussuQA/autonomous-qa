# linkplus-dashboard Test Matrix

## combination test matrix

---

1. **User Role Coverage** (5 types):
   - `admin` (Company Manager), `mangr` (Store Manager), `linkg` (Link Generator), `tmplc` (Template Creator), `user` (Viewer)
   - How to map/verify: log in with a user holding each role (or combined roles). Check that buttons, menu items, and pages appear/are blocked as documented in `Authorization.js`. Key gates: canCreateLink, canEditLink(isOwn), canCreateTemplate, canEditTemplate(isOwn), canAccessTeamFeature, canCreateTeam, refund button visible, settings pages accessible.
   - Gaps to flag: any test suite that only exercises `admin`; missing coverage for `tmplc`-only and `linkg`-only edge cases where one can create but not the other; missing "isOwn=false" coverage for link/template edit.

2. **Link Status Coverage** (3 types):
   - `pending`, `paid`, `expired`
   - How to map/verify: source is `STATUS_LINK` in `contexts/Template.js` and `linkData.state` in link detail page. Filter toggles on overview page cycle through these values. Edit page sets `editAble = state === 'paid' || state === 'expired'`. Disable action requires `state === 'active' || state === 'pending'`.
   - Gaps to flag: missing test for attempting to edit a `paid` or `expired` link (form submit button must be disabled). Missing test for disable action on a `paid` link (should not be available). Missing coverage for `active` state (distinct from `pending` in detail page action bar).

3. **Charge Status Coverage** (5 types):
   - `successful` (refunded_amount=0 → paid), `successful` (partial refund, refunded_amount < amount → partial refunded), `successful` (full refund, refunded_amount = amount → refunded), `pending` (capturable), `failed`
   - How to map/verify: `getBadgeStyles()` in `TrCharge.js` drives badge rendering. `canRefund` requires `data.refundable && (admin || mangr)`. `canCapture` requires `status === 'pending' && data.capturable`. `canSendReceipt` requires `status === 'successful'`.
   - Gaps to flag: missing test for `pending` + `capturable` charge showing capture/reverse buttons instead of refund/receipt buttons. Missing test for `failed` charge showing disabled action buttons. Missing partial-refund amount validation (min 1, max remaining amount).

4. **Refund Type Coverage** (2 types):
   - `full`, `partial`
   - How to map/verify: radio options in `CreateRefund.js`. Full refund option disabled when `!data.refundable`. Partial refund option disabled when `!data.partially_refundable`. Partial refund requires numeric amount input with min=1 and max=remaining_refundable_amount.
   - Gaps to flag: missing test where full refund is disabled but partial is available (and vice versa). Missing boundary tests for partial refund amount (exactly 1, exactly max, above max).

5. **Link Usage Type Coverage** (2 types):
   - `multiple` (multi-use), `oneTime` (single-use)
   - How to map/verify: `usageOptions` in `LinkUsage.js`, bound to `usage` form field. Payload sends `multiple_usage: data.usage == 'multiple'`. Both options must be tested for link creation and link edit (edit shows existing value from `linkData.multiple_usage`).
   - Gaps to flag: missing test that ensures single-use link cannot be paid twice.

6. **Template Type Coverage** (2 types):
   - `base` (standard payment link), `npa` (save-card / NPA)
   - How to map/verify: `BASE_TEMPLATE_TYPE = 'base'` and `NPA_TEMPLATE_TYPE = 'npa'` in `TemplateConstants.js`. NPA templates skip amount/currency validation and use `amount: 0`. Link create form hides amount+currency fields when `isNpaTemplate`. Product details section on link detail also checks `isNpaTemplate`.
   - Gaps to flag: missing test creating a link from NPA template (amount field absent, currency defaults to `defaultCurrency`). Missing test that NPA template option is hidden for npaHidden PSPs (icbc, ktc, kgp).

7. **Payment Method Coverage** (25+ types):
   - Cards (card), PromptPay (promptPay), TrueMoney Wallet (truemoney), TrueMoney JumpApp (truemoney_jumpapp), Internet Banking (internetBanking — bay/bbl/ktb/scb), Mobile Banking (mobileBanking — bay/bbl/kbank/scb/ktb/ocbc), Installment (installment — bay/bbl/first_choice/kbank/ktc/scb/ttb/uob/mbb), FPX (fpx), PayNow (paynow), Alipay Online (alipayOnline), Alipay HK (alipayHk), Alipay CN (alipayCn), Touch 'n Go (touchNGo), ShopeePay (shopeepay), ShopeePay JumpApp, Boost (boost), GrabPay (grabPay), Maybank QR (maybankQr), DuitNow QR (duitnowQr), DuitNow OBW (duitnowObw), PayPay (paypay), Dana (dana), KaKaoPay (kakaopay), GCash (gcash), LINE Pay (rabbitlinePay), WeChat Pay (weChatPay), Google Pay (googlepay)
   - How to map/verify: `capabilityKey` object in `contexts/Capabilities.js` and `methodSupportList` in `utils/capabilitiesApi.js` enumerate all supported types. Template creation requires at least one method active. Internet banking and mobile banking require at least one bank selected. Installment requires bank + at least one term selected (`validateInstallmentBanks`, `validateInstallmentTerms`).
   - Gaps to flag: missing tests for installment with no bank selected (should block save). Missing tests for internet banking with all banks deselected (should block save). Missing coverage of Google Pay-specific configuration (merchant ID, billing address, phone number flags). Missing coverage for multi-currency payment methods (card/googlepay allow multiple currencies).

8. **Installment Term Coverage** (varies per bank, typically 3/4/6/10/12 months):
   - Each installment bank has configurable `installment_terms` array with monthly values, each with `isActive` flag.
   - How to map/verify: `validateInstallmentTerms()` in `Capabilities.js` ensures every active installment bank has at least one active term. `getSelectedInstallmentTermList()` in `capabilitiesApi.js` collects active months for the API payload.
   - Gaps to flag: missing test for bank active but zero terms selected (invalid state). Missing test that deactivating all terms for one bank while another bank has terms still blocks save.

9. **Zero-Interest Installment Coverage** (2 types):
   - `merchant` (merchant absorbs cost), `customers` (customers pay interest)
   - How to map/verify: `ZeroInterestInstallment` enum in `utils/enums.js`. Controlled by `zeroInterestInstallment` boolean form field in `CreateTemplate.js`. Only shown when at least one installment method is active (`hasInstallment`). Payload sends `zero_interest_installment`.
   - Gaps to flag: missing test that toggle disappears when all installment methods are deactivated. Missing test for editing template and flipping this value.

10. **Onboarding Review Status Coverage** (4 types):
    - `initial`, `pending`, `approved`, `rejected`
    - How to map/verify: `ReviewStatus` enum in `utils/enums.js`. Used in `updateCompanyStatus` API call. Pages: `onboardv2/index.js` (form), `onboardv2/pending.js`, `onboardv2/approved.js`, `onboardv2/rejected.js`. `isOnboarded` in `AuthorizationContext` gates access to the main dashboard.
    - Gaps to flag: missing test for navigation blocking when status is `pending` (user should not access overview). Missing test for `rejected` state displaying correct rejection page with re-submission path.

11. **PSP Subdomain / Feature Flag Coverage** (5 feature flags across 3 PSPs):
    - `kgp`: linkExpiryRequired=true, linkExpiryMaxDate=90days, linkEmailHidden=true, npaHidden=true
    - `ktc`: refundPolicyRequired=true, npaHidden=true
    - `icbc`: npaHidden=true
    - Default (no match): all features disabled (expiry optional, email send visible, NPA visible, refund policy optional)
    - How to map/verify: `hasFeature()` in `config/features.js` reads subdomain from URL. Tests must be run against or mocked with each subdomain. Check: email button presence, expiry date required validation, NPA template type availability, refund policy upload requirement.
    - Gaps to flag: missing test for kgp expiry date required validation (form should not submit without expiry date). Missing test that email dialog does not appear for kgp. Missing test that NPA template option is hidden for icbc/ktc/kgp.

12. **Settings Page Access Coverage** (7 pages × 5 roles):
    - `teams`: accessible by all roles (admin, mangr, linkg, tmplc, user)
    - `branding`: accessible by admin and mangr only
    - `webhooks`: admin only
    - `keys`: admin only
    - `api-keys`: admin only
    - `return-url`: admin only
    - `payment-methods-configurations`: admin only
    - How to map/verify: `pageMenu()` in `utils/team.js` defines role-to-page mapping. Each settings page checks role authorization and returns `<ErrorPage statusCode={404} />` for unauthorized users.
    - Gaps to flag: missing test for store manager attempting to access keys/webhooks (should get 404). Missing test for link generator/viewer accessing branding (should get 404). Missing coverage for company admin save button on branding (non-admin cannot see save).

13. **Link/Template Ownership Coverage** (2 types):
    - `isOwn = true` (creator of the link/template), `isOwn = false` (someone else's link/template)
    - How to map/verify: `canEditLink(isOwn)` and `canEditTemplate(isOwn)` in `Authorization.js`. Company admin can always edit. Store manager and link/template generators can only edit their own items. Evaluated as `session?.id === linkData?.created_by`.
    - Gaps to flag: missing test for store manager trying to edit another user's link (edit button should not appear). Missing test for template creator editing another user's template.

14. **Currency Coverage** (multi-currency for card/googlepay):
    - `THB`, `JPY`, and other currencies returned by capabilities API for card/googlepay payment methods
    - How to map/verify: `currencyOptions()` in `utils/currencies.js`. Multi-currency only available when ALL payment methods in the template are card or googlepay. `convertFloatToSatang()` skips ×100 conversion for JPY. Currency selector shown in link create form when template supports it.
    - Gaps to flag: missing test that JPY amount is not multiplied by 100 (satang conversion). Missing test that mixed payment methods (card + PromptPay) force a single default currency.

15. **Password Validation Coverage** (4 rule dimensions):
    - Minimum 8 characters, at least 1 uppercase letter, at least 1 lowercase letter, at least 1 digit, allowed symbols: `@ # $ % & ? * _`
    - How to map/verify: `isPasswordFormat()` regex in `utils/validation.js`, used via Yup `password()` method in invitation.js, change-password.js. Both new password fields must match for confirm-password test.
    - Gaps to flag: missing boundary test for exactly 8 chars (valid) vs 7 chars (invalid). Missing test for password with only uppercase+digit (missing lowercase — should fail). Missing test for disallowed symbol (e.g. `!` or `^`) in password.

16. **Return URL Validation Coverage** (3 states):
    - Valid HTTPS URL (must pass), empty/blank string (treated as valid — optional field), invalid format (non-HTTPS, too long >2000 chars, malformed domain — must fail)
    - How to map/verify: `isCorrectReturnUrlFormat()` in `utils/validation.js`. Used in CreateLink, EditLink, CreateTemplate, ReturnURI settings page. HTTP URLs must be rejected. URLs >2000 chars must be rejected.
    - Gaps to flag: missing test with HTTP instead of HTTPS (should fail). Missing test for URL exactly 2000 chars (valid) vs 2001 chars (invalid). Missing test that empty string is accepted as "no return URL".

17. **Team Member Role Assignment Coverage** (5 roles, multi-select):
    - `admin`, `mangr`, `linkg`, `tmplc`, `user`
    - How to map/verify: `roleKey` in `utils/roles.js`. Role selection component in `components/settings/teams/Role.js`. API sends `roles` array. Minimum 1 role required. Defaults to `['user']` if empty array submitted. Cannot change role of another admin.
    - Gaps to flag: missing test for submitting zero roles (should fail validation). Missing test for removing all roles from a non-admin member (should default to user role). Missing test that the "Change role" button is disabled when target member is a company admin.

18. **Email Format Validation Coverage** (3 states):
    - Valid email (user@domain.com), invalid format (no @, no domain, local-only), empty string (fails required validation)
    - How to map/verify: Yup `string().email()` used in: forgot-password.js, invitation email in team add/add-member pages, send receipt dialog, change-password API call doesn't validate email. Email lowercased before API call in team flows.
    - Gaps to flag: missing test for email with uppercase characters (should be lowercased before submission). Missing test for email with leading/trailing spaces (send receipt trims whitespace via `replace(/\s+/g, '')`).

19. **Charge Capture/Reverse Coverage** (2 actions):
    - `capture` (charge the card), `reverse` (reverse authorization)
    - How to map/verify: `capture()` and `reverse()` in `apis/capture/index.js`. Only shown when `data.status === 'pending' && data.capturable`. Buttons replace refund/receipt buttons entirely. After successful capture the local cache updates charge status to `successful` (capture) or `reversed` (reverse).
    - Gaps to flag: missing test for a non-capturable pending charge (should show refund button, not capture/reverse). Missing test that cache update reflects the new status immediately without re-fetch.

20. **Bulk Link Document Coverage** (1 document type):
    - `bulk_link_creation_report` — the only `kind` value for documents API
    - How to map/verify: `getDocuments()` in `apis/documents/index.js` always passes `kind: 'bulk_link_creation_report'`. Template document download uses `getTemplateDocument(id)`. Bulk upload sends `Content-Type: multipart/form-data` to `/links/bulk`.
    - Gaps to flag: missing test that downloading the CSV template before uploading works correctly. Missing test that uploading an invalid file type or empty file is handled gracefully.

21. **Language / Locale Coverage** (3 locales):
    - `th` (Thai), `en` (English / en-US), `jp` (Japanese / ja-JP)
    - How to map/verify: `Lang` and `LocaleMapping` enums in `utils/enums.js`. Default language set in branding settings (`default_locale`). `SwitchLanguageDropDown` / `SwitchLanguageRadioButton` components. `usePersistLocaleCookie` hook persists selection. Japan PSP shows "Notation on the Act" label instead of "Refund Policy" in onboarding.
    - Gaps to flag: missing test that switching language updates all i18n strings. Missing test for Japan PSP showing correct label override. Missing test that locale persists across page navigation via cookie.

22. **Onboarding Step Completion Coverage** (3 steps):
    - Step 1: Store Profile (storeName required), Step 2: Store Logo (PNG/JPG upload), Step 3: Refund Policy (PDF upload, required for ktc/kgp PSPs)
    - How to map/verify: `completedCount` tracked in `contexts/Onboard.js`. `canSubmitForm` in `FormContent.js` requires `profileComplete && isLogoComplete && (!refundPolicyRequired || isRefundPolicyAdded)`. Submit button shows `(n/3)` suffix until all completed.
    - Gaps to flag: missing test that submit button label shows progress (e.g. "Submit (1/3)"). Missing test that for non-kgp/ktc PSPs the refund policy step is optional and form submits with 2/3 completed. Missing test that re-uploading a file updates the filename display.
