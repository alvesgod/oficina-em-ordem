# Database foundation and authentication

## Inspection and migrations
The connected project had no public tables, policies or auth users. Its existing `rls_auto_enable` event function was left unchanged. No pre-existing data was removed.

- `20261119034307`: 17 tables, grants, RLS policies, composite relationships, indexes, update timestamps and atomic signup trigger.
- `20261119034418`: explicit deny policy on webhook events and restricted trigger-function execution.

## Created tables and every RLS policy
All 17 tables have RLS enabled. There is no unrestricted authenticated access.

| Table | Policies | Access |
| --- | --- | --- |
| profiles | profiles_read_self; profiles_update_self | Own profile only. No roles here. |
| organizations | organizations_read_member; organizations_update_manager | Members read; owner/admin update. No direct creation. |
| organization_members | members_read_organization | Members read their organization membership list; no direct changes. |
| plans | plans_read_catalog | Public read of available trial plans only. No client changes. |
| plan_features | features_read_catalog | Public read for available trial plans only. |
| subscriptions | subscriptions_read_manager | Owner/admin read; no client writes. |
| payments | payments_read_manager | Owner/admin read; no client writes. |
| webhook_events | webhook_events_block_users | No ordinary user access; service-only. |
| customers | customers_member_access | Members manage their organization's records. |
| vehicles | vehicles_member_access | Members manage their organization's records. |
| service_orders | orders_member_access | Members manage their organization's records. |
| service_order_items | items_member_access | Members manage their organization's records. |
| service_order_approvals | approvals_read_member; approvals_create_member | Members read and append; no client editing/deletion. |
| financial_entries | finance_manager_access | Owner/admin manage; staff denied. |
| maintenance_reminders | reminders_member_access | Members manage their organization's records. |
| message_templates | templates_read_member; templates_create_manager; templates_update_manager; templates_delete_manager | Members read; owner/admin manage. |
| audit_logs | audit_read_manager | Owner/admin read; no client writes. |

## Tenant isolation
`organization_members` is the dedicated role table (`owner`, `admin`, `staff`). `org_access` checks `auth.uid()` against membership and permitted roles, with a fixed empty search path. It accepts no caller-selected user ID and only returns a boolean. Its security-definer permission intentionally avoids recursive membership RLS; the advisor warning is reviewed and accepted, not a privilege-escalation path.

Every tenant record carries organization_id. Profiles are global user identities; plans/features are a global catalog. Unresolved provider webhook events may have a null organization until trusted processing associates them; they are never exposed to clients.

Composite foreign keys enforce matching organization and customer/vehicle/order/subscription. Authorized writes cannot link to another tenant's records. Server functions accept no organization_id; they resolve membership from the authenticated identity. Ordinary operations never use a service-role client. Direct Data API attempts still face RLS.

One organization per user and one owner per organization are enforced in this foundation. Ownership transfer, invitations and multiple-workshop switching are not implemented. Platform-admin pages are denied to all organization users until a separate platform authorization model exists.

## Signup and ownership
An app-owned Auth lifecycle trigger creates the profile, new organization, owner membership, subscription and creation audit log in one transaction. The role is a literal `owner`, never taken from editable metadata. An allowlisted trial plan code is checked against the catalog. The UI selects the sole available `trial` plan; no paid prices or entitlements were invented. `now()` supplies the start and exact 15-day end on the server.

Email confirmation remains required. Successful unconfirmed signup is not treated as login. Browser sessions persist with the generated client; protected routes revalidate the user. Logout cancels queries, clears private cache, signs out and replaces navigation history. Password recovery has a public `/reset-password` page plus the existing Portuguese alias, checks recovery state and calls updateUser with only the new password.

## Verification
- 10 tests passed, including real two-account owner/trial and RLS integration tests.
- Both organizations tested for foreign reads/writes, record moves, role escalation, billing writes and cross-tenant foreign keys; attempts denied.
- Real browser password login, onboarding save/readback, hard-refresh session, admin denial and logout passed with no runtime errors.
- All shop pages and access forms rendered at desktop/phone widths and light/dark themes, with no horizontal overflow.
- Hosted auth settings read: email enabled, automatic confirmation disabled.
- Public signup reached Auth but email sending returned a rate-limit error. Delivered confirmation and recovery links and recovery password update remain unverified; no consent checks were bypassed to mint links.
- Tests use temporary accounts only, with secrets held outside the repository. Temporary organization data is cleaned after verification.

## Remaining external security configuration
1. Set production Site URL and allow exact preview/published redirect URLs for `/entrar` and `/reset-password` in Authentication URL configuration. Local browser origin is for tests, not production.
2. Configure a production auth email sender and adequate email rate limits; current sending limits blocked real registration verification. Confirm both delivered link flows once configured.
3. Review leaked-password protection, password policy, CAPTCHA, MFA and session limits in hosted auth settings; these were not changed and cannot be verified from the public settings endpoint.
4. Review the pre-existing execution grants on `rls_auto_enable`; it was not altered by this implementation.
5. Payment processing, webhook ingestion, platform-admin authorization, invitations and operational CRUD remain outside this foundation. No payment endpoint or service key was exposed.