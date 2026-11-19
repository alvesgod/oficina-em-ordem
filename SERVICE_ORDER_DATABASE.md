# Service order database corrections

## Inspection and migration

Applied versioned migration `20261119040906_9a6cdae8-46ab-4778-8644-2b18b722d737.sql` after explaining its scope. No tables were recreated, no existing rows were deleted, and no frontend files were changed.

Inspection confirmed the existing unique `(organization_id, number)` constraint, positive-number check, tenant policy, composite vehicle/customer relationship, and timestamp trigger. There were **zero existing service orders** before migration. The previous default was `orcamento` and the six legacy statuses were Portuguese.

## Atomic numbering

- Adds `organizations.service_order_last_number`, initialized to zero or the highest existing order number in each organization.
- `assign_service_order_number` runs before every creation. It increments the organization's counter with a single PostgreSQL update and uses the returned value as the number, replacing any number submitted by a client.
- The organization row remains locked until transaction completion. Concurrent requests for that organization wait and increment the committed value. Other organizations have independent counters.
- A failed creation rolls back the counter increment. Deleting a committed order does not rewind the counter or reuse its number.
- Updates cannot change an existing order's number or organization. A separate trigger prevents API roles, including service_role, from manipulating the counter directly.
- The unique constraint is unchanged. RLS policies and grants are unchanged. The numbering trigger is security-definer with an empty search path and no direct execution grant to public, anon, authenticated, or service_role; ordinary order writes still pass existing RLS.
- A table lock makes initialization and status conversion atomic against concurrent writes during migration. No ongoing table-wide lock is used for creation.

## Status conversion

| Existing | Standardized |
| --- | --- |
| orcamento | draft |
| aprovada | approved |
| em_execucao | in_progress |
| concluida | completed |
| entregue | delivered |
| cancelada | cancelled |

`awaiting_approval` is additionally allowed. The default is now `draft`. PostgreSQL enforces exactly these seven statuses with the replaced check constraint. Unmapped statuses would abort the migration instead of being discarded. Conversion preserves historical timestamps by temporarily disabling only the update-timestamp trigger within the migration transaction.

## Verification

`RUN_SERVICE_ORDER_DB_TESTS=1 bunx vitest run src/test/service-orders-database.test.ts`: **15 tests passed** against the connected Supabase database with two authenticated temporary owner accounts.

- Both organizations independently received 1, then 2.
- Twelve parallel authenticated requests in one organization received exactly 3 through 14, with no duplicates.
- Submitted number 999999 was replaced with 15.
- Attempts to change an existing number to 900 or the organization counter to 500 were rejected with PostgreSQL error 42501; saved values remained 15.
- All seven statuses passed creation and update validation.
- Invalid and all six legacy statuses were rejected with error 23514. Failed creations did not consume numbers: the next successful number was 16.
- Invalid status updates were rejected.
- After deleting committed number 16, the next number was 17, not 16.
- Temporary accounts and their organizations, customers, vehicles, orders, memberships, subscriptions and audit rows were removed. The pre/post-migration order count was zero and its fingerprint was unchanged (`d41d8cd98f00b204e9800998ecf8427e`).

## Limitations and unchanged scope

- There were no pre-existing orders to exercise legacy-row conversion or max-number initialization on live historical data; those paths are implemented in the migration, but not claimed as live-data tests.
- Numbering serializes writes to the same organization's row, including organization edits. This is the intentional concurrency tradeoff; failed transactions roll back and callers may retry transaction/deadlock errors.
- Numbers are immutable identifiers, not a guarantee of gap-free history after deletion. Multi-organization batch writes should lock organizations in a consistent order or retry deadlocks.
- Three security-definer execution warnings predate this migration; none were introduced, and no unrelated security configuration was changed.
- No Service Order interface, workflow transition restrictions, payment processing, or unrelated database changes were implemented.