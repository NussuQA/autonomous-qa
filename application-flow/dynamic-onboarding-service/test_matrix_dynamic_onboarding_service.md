# Combination Test Matrix — Dynamic Onboarding Service

## combination test matrix

1. **Actor / User Type Coverage** (4 types):
   - cms (CMS operator via JWT), account (merchant via session token / form link), system (internal/automated processes), api (partner via API key)
   - Map every API endpoint to the actor type that can call it; verify that each actor type can only reach its authorized routes and is denied on others.
   - Gap: If actor type is not tested on boundary routes, unauthorized access or accidental permission grants may go undetected.

2. **Authentication Method Coverage** (4 methods):
   - Email/password login, External SSO login (opn_sso / Opn OIDC), Bearer session token (form link), API key (X-API-Key header for public API)
   - Test each auth method independently: valid credential, missing credential, expired credential, malformed credential; verify the correct error code is returned (MISSING_TOKEN, INVALID_TOKEN, EXPIRED_TOKEN, MISSING_API_KEY, INVALID_API_KEY, EXPIRED_API_KEY).
   - Gap: If only one auth method is exercised, bugs in the other three auth paths remain hidden.

3. **Organization Membership Status Coverage** (3 statuses):
   - active, pending, revoked
   - For each status, attempt to access a JWT-protected endpoint; verify "active" succeeds, "pending" returns FORBIDDEN, "revoked" returns FORBIDDEN.
   - Gap: Membership status checks are enforced in middleware; missing coverage allows revoked or pending users to act as active members.

4. **Application Workflow State Coverage** (11 states):
   - started, pendingMerchant, pendingMSA, msaSigned, pendingUW, uwApproved, uwDeclined, uwCancelled, toBeReviewed, accepted, rejected
   - For each state, attempt every workflow event (accept, reject, invite_merchant, sendToUnderwriting, send_msa, generate_msa, edit_email, return_to_update, reopen) and verify the allowed/blocked matrix matches the state-event matrix document.
   - Gap: If state-event combinations are not tested systematically, an invalid transition could corrupt application state in production.

5. **Workflow Event Coverage** (10 events):
   - accept, reject, invite_merchant, sendToUnderwriting, send_msa, generate_msa, edit_email, return_to_update, reopen, uw_decision (webhook-driven), msa_signed (webhook-driven)
   - Test each event with a valid application in an appropriate state, with missing required fields, and with an application in a forbidden state; verify state transitions, note creation, and activity log entries.
   - Gap: Untested events may silently fail or produce incorrect state transitions.

6. **Onboarding Program Status Coverage** (3 statuses):
   - inactive (default on creation), active, deactivated
   - Test program activation pre-conditions (all required attributes present vs. missing); test that applications can only be created under active programs; test that deactivated programs cannot be reactivated (invalid transition); test that inactive program blocks application search.
   - Gap: Applications created under non-active programs or programs that become deactivated may reach inconsistent states.

7. **Program Workflow Mode Coverage** (2 modes):
   - manual, auto
   - Verify that submitting an application under an "auto" mode program sets MSAExecutionMode to "partner_managed"; verify "manual" mode does not set this field.
   - Gap: MSA execution path diverges based on workflow mode; untested auto mode may cause incorrect MSA handling.

8. **Document Kind and Type Coverage** (2 kinds, 9 document types):
   - Kinds: registration, review
   - Registration types: beneficialOwnerControlOwnerInformation, businessInformation, bankingAndFinancialInformation, processingInformation, otherInformation
   - Review types: msa, msaSigned, underwritingAex, others
   - Test upload, download, delete, and listing for each document type; verify kind-based filtering returns only the correct subset; validate that invalid document types are rejected with INVALID_REQUEST_PARAMETERS.
   - Gap: If document type validation is not exercised per type, miscategorized or unsupported document types may be accepted silently.

9. **File Validation Coverage** (3 dimensions):
   - Content type: accepted vs. rejected MIME types
   - File size: zero bytes, exactly at limit (10 MB default), one byte over limit
   - Encoding: valid base64, invalid base64, empty string
   - Test each combination at the public upload endpoint and verify the correct error codes (INVALID_CONTENT_TYPE, INVALID_FILE_SIZE, INVALID_REQUEST_PARAMETERS).
   - Gap: Missing boundary tests allow oversized or malformed files to be stored, causing downstream processing errors.

10. **Registration Document Count Limit Coverage** (3 scenarios):
    - Total existing + incoming documents below limit (50 default), exactly at limit, one over limit
    - Test from the public API upload endpoint; verify rejection with UNPROCESSABLE_ENTITY when limit is exceeded.
    - Gap: Without boundary testing, the count limit enforcement may silently pass or incorrectly block uploads.

11. **Data Section Coverage** (12 sections in MerchantE workflow):
    - BasicInformation, MerchantDetails, BusinessDetails, BankDetails, PaymentMethods, BusinessRepresentatives, Transaction (registration sections); MerchantInformationReview, MerchantHierarchyAssignment, SolutionsReview, FeeScheduleReview, OtherInformationReview (review sections)
    - Test create and patch operations with each section populated, partially populated, and empty; verify shallow merge behavior on patch; verify that mandatory validation fields block submission.
    - Gap: Untested sections may accept invalid or missing data that later fails AEX underwriting submission.

12. **Enabled Attributes Validation Coverage** (7 attribute types):
    - BankSponsorships, AssociationIDs, AexModelIDs, ProductIDs, BetIDs, FeeIDs, FormID
    - Test partner and onboarding program creation/update with each attribute: all present and valid, one missing entirely, one referencing a non-existent ID; verify RESOURCE_NOT_FOUND for unknown IDs and INVALID_ONBOARDING_PROGRAM_SETUP for missing required attributes on activation.
    - Gap: If attribute validation is incomplete, programs may be activated in an invalid configuration that breaks downstream application workflows.

13. **AEX Underwriting Decision Coverage** (3 decision types):
    - Approve (transitions to uwApproved), Decline (transitions to uwDeclined), Cancel (transitions to uwCancelled)
    - Test each decision type via AEX webhook with valid auth, and verify state transition, decision timestamp, TIN check results, and UW reason are stored.
    - Gap: A missing decision type test may allow an unmapped decision to leave the application in an incorrect or stuck state.

14. **AEX IRS TIN Check Result Coverage** (9 result values):
    - TIN/Name combo matches IRS, TIN missing or not 9 digits, TIN not currently issued, TIN and Name combination does not match IRS records, Invalid TIN Matching request, Duplicate TIN Matching request, TIN/Name combo matches IRS SSN, TIN/Name combo matches IRS EIN, TIN/Name combo matches IRS SSN/EIN
    - Verify each TIN check result is correctly stored in the underwriting record; test IsKnownAexIRSMatchResult boundary with an unknown value.
    - Gap: Unknown TIN results stored as unexpected values may cause reporting or compliance issues.

15. **Application Search Filter Coverage** (3 tab filters + search + sort):
    - Tab filters: in_progress, rejected, accepted; plus no filter (all applications)
    - Test each tab filter independently; test search_query with partial name/email match; test sort by available fields in ascending and descending order; test invalid tab filter returns INVALID_REQUEST_PARAMETERS.
    - Gap: Incorrect filtering logic could expose applications of one status to operators managing a different queue.

16. **Pagination Coverage** (3 scenarios):
    - First page, middle page, last page; page with zero results; invalid page number or page size
    - Apply to all paginated endpoints (applications, partners, programs, documents, notes, activity logs, users, master data).
    - Gap: Off-by-one errors in pagination can result in duplicate or missing records in API responses.

17. **Application Note Type Coverage** (3 types):
    - internal (added by CMS), rejected (added on rejection event), requested_update (added on change request event)
    - Verify each note type is created by the corresponding action; verify notes are returned with the correct type in the listing endpoint.
    - Gap: Incorrectly typed notes may cause audit trail confusion and incorrect workflow notes being displayed.

18. **Activity Log Actor Type Coverage** (4 actor types):
    - cms, account, system, api
    - Verify each action (create, update, submit, upload, sign, etc.) logs the correct actor type; verify activity logs are persisted after each qualifying API call.
    - Gap: Missing or incorrect actor type in logs violates audit requirements and makes post-incident investigation unreliable.

19. **External Service Integration Coverage** (5 services):
    - Core (account creation, API key authentication, email update), AEX (underwriting submission + webhook), MBS (merchant boarding), Docusign (MSA send + webhook), Gotenberg (PDF generation)
    - Test success response handling, timeout/unavailable scenarios (ThirdPartyUnavailableError), and unexpected error response scenarios (ThirdPartyErrorResponseError) for each service.
    - Gap: Untested failure modes of external services may cause unhandled panics or silent data corruption under production failure conditions.

20. **Error Code Coverage** (key error categories):
    - INVALID_REQUEST_PARAMETERS, INVALID_STATE, INVALID_FILE_SIZE, INVALID_CONTENT_TYPE, INVALID_ONBOARDING_PROGRAM_SETUP, MISSING_SIGNED_MSA, MISSING_UNDERWRITING_APPROVAL, MISSING_EMAIL, INVALID_STATUS, PROGRAM_IN_USE, DUPLICATED, MERCHANT_NAME_ALREADY_EXISTS, EMAIL_ALREADY_EXISTS, MERCHANT_NAME_AND_EMAIL_ALREADY_EXISTS, RESOURCE_NOT_FOUND, FORBIDDEN, MISSING_TOKEN, INVALID_TOKEN, EXPIRED_TOKEN, MISSING_API_KEY, INVALID_API_KEY, EXPIRED_API_KEY, UNPROCESSABLE_ENTITY, INTERNAL_ERROR, THIRD_PARTY_UNAVAILABLE, THIRD_PARTY_ERROR_RESPONSE
    - For each error code, identify at least one scenario that triggers it and verify the HTTP status code, error code field, and detail message are correct in the response.
    - Gap: Without explicit error code testing, front-end and partner integrations may handle unexpected error shapes incorrectly.

21. **Form Link Expiry Coverage** (3 scenarios):
    - Active token (not yet expired), expired token (ExpiresAt before now), non-existent/invalid token
    - Test accessing /form/* endpoints with each scenario; verify EXPIRED_TOKEN and INVALID_TOKEN errors respectively.
    - Gap: Expired session tokens that are accepted allow merchants to continue modifying applications after the intended deadline.

22. **Form Link Expiration Period Coverage** (3 boundary values):
    - Minimum (1 minute), maximum (1440 minutes / 24 hours), out-of-range values (0, negative, 1441+)
    - Verify boundary validation in CreateFormLinkRequest; verify out-of-range values return INVALID_REQUEST_PARAMETERS.
    - Gap: Incorrectly configured expiry periods may create links that never expire or expire immediately.

23. **Duplicate Application Coverage** (3 duplicate scenarios):
    - Duplicate merchant name only, duplicate email only, duplicate name and email together
    - Verify each duplicate scenario returns the corresponding error code (MERCHANT_NAME_ALREADY_EXISTS, EMAIL_ALREADY_EXISTS, MERCHANT_NAME_AND_EMAIL_ALREADY_EXISTS) from the DUPLICATED category.
    - Gap: Missing duplicate detection tests may allow multiple applications for the same merchant, causing data integrity and underwriting issues.

24. **Master Data Type Coverage** (7 partner-scoped types):
    - banks, aex_models, associations, bet_tables, products, merchant_forms, fees
    - Test retrieval of each type at the partner level and onboarding program level; verify empty results when no items are enabled; verify unauthorized access returns FORBIDDEN.
    - Gap: Incorrectly scoped master data could expose one partner's configuration to another.

25. **Reference Data Resource Coverage** (key ref data types from embedded CSV files):
    - NAICS category/sub-category, MCC, country, state, refund_policy, lead_source, detail_lead_source, event, dda_type, business_identification, ubo_personal_identification_type, timing_of_first_representment, timing_of_final_representment, ach_returned_check_fee_maximum_representment, fee schedule types, terminals and equipment enums, communication_type, chain, me_integrated_solution, other_solution, features_functionality_and_add_ons, additional_solution, rating
    - Test GetRefData and GetFilteredRefData for each registered resource; verify child resource filtering by parent ID; verify unknown resource names return RESOURCE_NOT_FOUND.
    - Gap: Missing ref data coverage allows the form UI to display blank drop-downs or accept unvalidated enum values.
