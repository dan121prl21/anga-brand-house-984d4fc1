# Roadmap

Owner's master prompt (2026-12-15) asks for 11 stages; done in order, nothing rebuilt.

## In progress
- [ ] Stage 4: twelve additional cleanings in the quote form; unique reference code ANGA-YYYY-NNNNNN
- [ ] Stage 5: confirmation with reference and summary; notification states and retry
- [ ] Stage 6 (part): status history with note, search by reference, failed notifications filter

## To check
- [ ] Quote submission with photos end to end in this project (not exercised after the import)

## Next stages (not started)
- [ ] Stage 6: manual quotes, editing quotes, customers module, internal notes
- [ ] Stage 7: PDF quotes (prices typed by the admin only), CSV/Excel export, print
- [ ] Stage 8: agenda and calendar, blocked days, conflicts
- [ ] Stage 9: staff, roles (main admin, admin, employee), job assignment
- [ ] Stage 10: finance (payments, balances) and statistics/reports
- [ ] Stage 11: security review and full test pass at the listed widths

## Done
- [x] Project imported from angatemifinal.zip into this project; database recreated from its three migrations (2026-12-15)
- [x] Transparent logos (oval, main name logo, house symbol); no white plate in dark theme; header, footer and admin header stay light

## Waiting on the owner
- [ ] Gallery section: owner wants one with real ANGA photos; add it when the photos are uploaded
- [ ] Reference video of the loading animation was not received (cover stays as it is: owner confirmed)
- [ ] First admin sign-in for lucumi084@gmail.com (access link at /admin/login); the admin area was not exercised signed in
- [ ] Export of earlier quotes (CSV) from the previous project, if any exist
- [ ] Optional: real photos to replace the illustrative ones
- [ ] Optional: Resend secrets (RESEND_API_KEY, RESEND_FROM_EMAIL, QUOTE_NOTIFY_EMAIL) for quote emails to an ANGA address

## Current request (2026-12-15, admin system continuation) - stopped: workspace out of credits
- [x] Dark theme: bars dark too, logo on a small light rounded plate (checked on desktop and mobile)
- [x] Database for customers, estimates, company settings, employees, agenda, activity log (migration 0003)
- [x] Tested rules: estimate totals, possible duplicate customers, agenda conflicts (src/test/admin-rules.test.ts)
- [ ] Phase 1 customers: server functions written (src/lib/customers.functions.ts), not exercised; screens missing (/admin/customers, customer section in quote detail, admin navigation)
- [ ] Phase 2 PDF estimates: pdf-lib installed; server functions, form, PDF and screen missing
- [ ] Phase 3 agenda and employees: server functions and screens missing
- [ ] Phase 4 signed-in tests with a temporary test user (browser-testing skill, sign-in reference); Phase 5 final report

## Current request (2026-12-15, import of anga-brand-house-main.zip + master prompt) - stopped: workspace out of credits
- [x] ZIP imported into this project (code, 19 images/logos re-uploaded as this project's assets); Lovable Cloud enabled; migrations 0000-0003 applied byte for byte
- [x] Private bucket quote-photos; email sign-in on; lucumi084@gmail.com allow-listed as main administrator (admin_emails.is_owner)
- [x] Migration 0004: specific-only requests, extras_details, client_type, internal_notes, payments, service_settings, business hours, portal lookups (portal_quotes/portal_estimates/portal_jobs)
- [x] Migration 0005: admin_dashboard(), admin_report(from,to), admin_estimate_balances()
- [x] Public: 12 specific services as a normal category (/$lang/services/specific) with required questions per service (src/data/specific-details.ts), counted in the selection, removable in the form; request can be specific-only
- [x] submitQuote stores extras/extras_details/client_type, reads the stored reference back before confirming, records notification status; retryQuoteNotification server function (no screen yet)
- [x] Confirmation shows the reference and a summary; home page has About, Services, Gallery (empty, ready for real photos) and Contact sections
- [ ] NOT TESTED in the browser: none of the above was exercised (no quote sent, no photos, no widths, no dark theme check)
- [ ] Tests for specificIssues/pruneSpecific and specific-only requests (src/test)
- [ ] Admin: /admin as dashboard + navigation; requests list (reference search, failed filter, history, notes, retry button); customers, estimates + PDF, agenda, employees, finance, reports (CSV/XLSX), settings: screens and most server functions still missing
- [ ] Client portal /portal (sign-up, sign-in, password reset, own requests/estimates/appointments); database lookups exist, screens missing
- [ ] Customer emails (status, estimate, appointment); Resend secrets missing: RESEND_API_KEY, RESEND_FROM_EMAIL, QUOTE_NOTIFY_EMAIL
- [ ] Owner decision: limit on repeated requests (no standard mechanism; only the honeypot exists)
- [ ] Responsive pass at the listed widths, full test pass, publish, deliver the three links
- [ ] Existing requests from the previous project are not in this database: owner's export needed
