# Release verdict — hold production deployment

435 automated cases passed. Zero executed cases failed. Firefox could not initialize a test profile, blocking 56 planned route cases. The 435 passes comprise 364 Chrome route and viewport checks, 56 WebKit checks and 15 Django or integrated browser tests. Route checks establish page availability, titles, image alt attributes and horizontal fit. They do not represent 420 separate purchases. The production build succeeded, Django found no model migration drift, and the Python and production npm dependency audits reported zero known advisories.

**The immediate release blocker is repository history.** Local environment files and the SQLite database are excluded from future commits and image builds. Earlier revisions remain accessible to anyone with the corresponding history. Review access and rotate affected credentials before publishing or deploying.

The remaining release checks are real-host TLS, trusted origin and media configuration, PostgreSQL simultaneous checkout and recovery, the merchant's verified payment destination, actual-device performance and Firefox compatibility. Configure NEXT_PUBLIC_SITE_URL before the public build to enable indexing and sitemap URLs. Verify farm certifications against merchant records. General settings persistence and full bilingual coverage remain open. The checkout uses a single inventory quantity for sale units; confirm how mixed packs, kilograms and dozens should consume physical stock before relying on automated stock counts.

The app is running locally at http://localhost:3000. Test purchases used disposable records. The audit preserved other pending work in the shared checkout. Several fixes are in working-tree files that already contained user edits; the branch commits alone are not a complete deployment artifact.

## Evidence
- [Case inventory and counts](COMPLETE_TEST_CASES.md)
- [Findings and fix status](BUG_REPORT.md)
- [Architecture and feature inventory](PROJECT_AUDIT.md)
- [Security audit](SECURITY_AUDIT.md)
- [Maharashtra PIN reconciliation](PINCODE_VALIDATION_REPORT.md)
- [Customer and staff workflows](ECOMMERCE_WORKFLOW_REPORT.md)
- [Performance measurements](PERFORMANCE_REPORT.md)

Local branch qa-fixes-2026-12-04. Commits 15c510f (file exclusions), 1e5b7b5 (patched dependencies), d83525e (cart hydration), 2b9a097 (upload forwarding), 22170e4 (checkout validation and reservation helper) and e5d2bb0 (Compose contact defaults). No deployment or push was performed.
