# Database and authentication
- [x] Create versioned schema, tenant policies and atomic signup provisioning.
- [x] Implement registration, verification, login, logout, recovery and protected onboarding.
- [x] Test isolation with two organizations and document tables, policies and remaining settings.
- [ ] Verify delivered confirmation and recovery links end-to-end: blocked by external email sending limits and unavailable authorized recovery-link test.

# Service order database corrections
- [x] Inspect and migrate atomic per-organization numbering and standardized statuses without changing the interface.
- [x] Validate sequential/concurrent numbering, client tampering, statuses and record preservation; document results in SERVICE_ORDER_DATABASE.md.