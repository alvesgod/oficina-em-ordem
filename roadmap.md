# Database and authentication
- [x] Create versioned schema, tenant policies and atomic signup provisioning.
- [x] Implement registration, verification, login, logout, recovery and protected onboarding.
- [x] Test isolation with two organizations and document tables, policies and remaining settings.
- [ ] Verify delivered confirmation and recovery links end-to-end: blocked by external email sending limits and unavailable authorized recovery-link test.

# Service order database corrections
- [x] Inspect and migrate atomic per-organization numbering and standardized statuses without changing the interface.
- [x] Validate sequential/concurrent numbering, client tampering, statuses and record preservation; document results in SERVICE_ORDER_DATABASE.md.

# Complete Service Order module
- [ ] Extend existing tables with snapshots, diagnosis, discounts, item categories and transactional saves/history.
- [ ] Implement authenticated listing, creation, editing, details, status changes and plan-gated date filters/audit.
- [ ] Generate Portuguese PDF and manual WhatsApp/file sharing with logo and shop details.
- [ ] Verify authenticated create/edit, calculations, statuses, tenant isolation, PDF and sharing on desktop/mobile in both themes.