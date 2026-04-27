# linkplus-dashboard Business User Flows

## Summary
Payment Links+ Dashboard is a Next.js merchant-facing dashboard for creating and managing payment links, templates, teams, and company settings. It supports multiple PSP subdomains (kgp, ktc, icbc, japan-based), role-based access control, and a range of payment methods across APAC markets.

---

1. **Authentication & Session Management** (8 criteria): login via Keycloak/NextAuth, forgot password request, reset password via token, invitation-based password creation, session persistence with token refresh, redirect to /overview on authenticated access to public pages, redirect to /onboardv2 when not onboarded, handle expired/invalid session states

2. **Merchant Onboarding (v2)** (9 criteria): display onboarding checklist form (3 steps), fill store profile (store name required, email pre-filled, description optional up to 100 chars), upload store logo (PNG/JPG), upload refund policy PDF (conditionally required for ktc/kgp PSPs, shown as "Notation on the Act" for Japan PSP), submit onboarding (createCompany for new accounts, updateCompany for existing), track progress with step counter, navigate to onboardv2/pending on submission, display pending/approved/rejected status pages, redirect to contact support from pending page

3. **Payment Link List (Overview)** (7 criteria): display paginated list of payment links (10 per page), search links by name with 1-second debounce, filter links by status (pending / paid / expired), display columns: status icon, amount, name, usage, expiry date, created date, actions, show empty state with template creation CTA when no links exist, refresh list after mutations

4. **Payment Link Creation** (12 criteria): open create-link modal from overview, select template (base or NPA/save-card type), enter link name (max 45 chars), enter amount and currency (skipped for NPA templates), add additional notes (max 255 chars), fill custom feature fields defined by template, set return URL (optional, must be HTTPS, max 2000 chars), choose link usage (multiple use vs one-time use), set expiry date/time (required for kgp PSP; max 90 days for kgp, 10 years otherwise), validate payment methods from template (at least one active), submit to create link and redirect to link detail, track analytics event on creation

5. **Bulk Payment Link Creation** (5 criteria): open bulk creation modal, select template, download CSV template document for the selected template, upload CSV file via file picker or drag-and-drop, submit bulk creation (multipart form data), view bulk creation report documents (paginated, kind=bulk_link_creation_report)

6. **Payment Link Detail View** (10 criteria): view link detail with breadcrumb navigation, display link name and chip status (active/pending/paid/expired), copy payment URL to clipboard, download QR code for the payment URL, send payment link via email (hidden for kgp PSP), view/expand product details section, view/expand payment methods section, view/expand charges list section, view email logs section, disable active/pending link via confirmation dialog

7. **Payment Link Editing** (6 criteria): access edit page (blocked for paid or expired links), edit link name (max 45 chars), edit custom feature fields, edit expiry date, edit additional notes (max 255 chars), save changes (button disabled if form not dirty, not valid, or link not editable), show error if template no longer exists

8. **Charge Management** (8 criteria): view paginated charges list per link (8 per page), filter charges by all/paid/refunded status, search charges by query, display charge status badge (paid / partial refunded / refunded / pending / failed), display payment method (card brand+last4 or source type), display charge date and time, initiate full or partial refund (role-restricted to admin/store-manager), reverse or capture pending/capturable charges (pre-authorization flow), send receipt email for successful charges, track refund analytics event

9. **Template Management** (11 criteria): view template gallery in dialog, create base template (name max 45 chars, payment methods, features/detail titles, return URL, installment interest settings), create NPA/save-card template (omits amount/currency, same payment method selection), validate payment methods (at least one active; installment requires bank + terms selection), add custom detail title fields (no dot in display names), set template return URL (optional, HTTPS), set zero-interest installment option when installment is active, edit existing template, delete template (with permission check on ownership), view template details, track analytics event on template creation

10. **Email Log Viewing** (3 criteria): view email delivery logs per link, paginate email log entries, display email log details (recipient, date, delivery status)

11. **Settings - Branding** (5 criteria): view current branding settings (logo preview, store name, description), update primary/background color via color picker, update accent/button color via color picker, set default language (th/en/jp), save changes (restricted to company admin for save, all roles can view)

12. **Settings - Omise API Keys** (4 criteria): view public key (pre-filled from session), update public key, update secret key (displayed as masked), save both keys together (only changed fields sent)

13. **Settings - API Keys** (4 criteria): view masked API key, generate new API key (create if none exists), roll (rotate) existing API key, copy new API key to clipboard after generation

14. **Settings - Webhooks** (2 criteria): view webhook URL for the company, view informational description about webhook usage (company-name interpolated)

15. **Settings - Return URL** (3 criteria): view current return URL, update return URL (must match HTTPS URL pattern, max 2000 chars), apply/save return URL

16. **Settings - Payment Methods Configurations (Google Pay)** (6 criteria): display empty state when Google Pay is not in merchant capabilities, display Google Pay configuration form when Google Pay capability exists, show warning when merchant ID is not yet configured, input/update Google Pay Merchant ID, toggle request billing address option, toggle request phone number option, save configuration (apply for first-time, update for subsequent)

17. **Settings - Teams List** (4 criteria): view paginated list of teams (7 per page), search teams by name, create new team (company admin only), navigate to team detail

18. **Settings - Team Creation** (5 criteria): enter team name (max 25 chars), enter first member email, assign roles to first member, send invitation email, optionally invite more members after team creation

19. **Settings - Team Detail & Member Management** (9 criteria): view team info and member list (7 per page), search members by name, edit team name inline, add new members to team, view member roles via chips, bulk select members via checkboxes, delete selected members (cannot remove self or company admin), move selected members to another team (cannot move company admin), create new team during member move and route there

20. **Settings - Member Role Management** (5 criteria): view member email and current roles, select one or more roles from role list (admin/mangr/linkg/tmplc/user), validate at least one role selected, save role changes (blocked if role unchanged or member is company admin), cancel and return to team detail

21. **Account - Change Password** (4 criteria): enter current password, enter new password (min 8 chars, upper+lower+digit, allowed symbols), confirm new password (must match), submit password change (clear form on success)

22. **Invitation - Password Creation** (3 criteria): receive invitation token via URL, set new password (same strength rules as change password), confirm password, submit to create account password and redirect to login

23. **App Center Onboard Flow** (3 criteria): display app-added confirmation screen, display app-approved screen, display app-rejected screen (integration with parent app center, separate from main onboarding)

24. **Role-Based Access Control** (10 criteria): company admin (admin) — full access to all features including team creation and all settings, store manager (mangr) — access to branding and teams viewing; can edit own links/templates, link generator (linkg) — can create/edit own links only, no template creation, template creator (tmplc) — can create/edit templates only, no link creation, viewer (user) — read-only link list and link sharing, no create/edit/refund, restrict settings pages (keys/webhooks/api-keys/return-url/payment-methods-configurations) to company admin only, restrict team management access to admin and store manager, block edit link if caller is not owner and not company admin, block refund actions to admin and store manager roles only, block template edit/delete if caller is not owner and not company admin

25. **PSP / Feature-Flag Conditional Behavior** (5 criteria): hide email send link button for kgp PSP (linkEmailHiddenFeature), require expiry date for kgp PSP (linkExpiryRequiredFeature), limit expiry date to 90 days for kgp PSP (linkExpiryMaxDateFeature), require refund policy upload for ktc and kgp PSPs during onboarding (refundPolicyRequiredFeature), hide NPA (save-card) template type for icbc/ktc/kgp PSPs (npaHiddenFeature)
