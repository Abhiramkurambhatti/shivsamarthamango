# Private farm portal

The Next.js storefront and dashboard share one Django REST Framework service, catalogue and order database. The dashboard now lives at [/admin](http://localhost:3000/admin). The legacy route redirects there. Public navigation omits admin links. The private layout excludes store chrome and requests no indexing.

Sign in with an existing Django superuser's unique email or username. Only owners can invite users through Team & access. Invitations and resets use a 30-minute single-use link. Sessions last eight hours or seven days with Remember me. Logout invalidates the session. Permission changes revoke previous access on the next authenticated request.

| Role | Scope |
| --- | --- |
| Owner | Original dashboard, products, pricing, variants, inventory, orders, enquiries, content, team permissions and activity |
| Manager | Assigned products, stock and availability, all orders and enquiries. Pricing and content are delegated separately. Peti editing requires both. |
| Staff | Assigned orders, limited delivery information and permitted status transitions |

The Next.js proxy forwards the HTTP-only session cookie and CSRF header to Django. Django checks roles and filters records. Login, recovery and anonymous CSRF initialization remain accessible. Audit records identify actors, actions, targets and changed fields without storing full before-and-after values.

## Files

- backend/config/settings.py and backend/store/{portal,models,views,urls,homepage_admin}.py
- backend/store/migrations/0015_private_portal.py adds membership, assignments and activity data.
- frontend/app/admin, admin-dashboard, globals.css, robots.ts, api/portal and api/upload
- frontend/lib/portal.ts and frontend/components/{SiteChrome,StoreChromeWrapper,HomepageEditors}.tsx
- backend/store/{test_portal,tests}.py, qa-report/journey.cjs, README.md and render.yaml. Automatic demo seeding was removed.

## Local verification

All 25 tests passed with QA_BROWSER=1 including Chrome checkout confirmation against a disposable test database. Tests covered CSRF, expired and signed-out sessions, customer and anonymous denial, throttling, role assignments, pricing restrictions, invitations, resets, CRUD, uploads, inventory, enquiries, mixed orders and tracking. The checkout test explicitly selects the 250–350 g fixture. No pending model changes. The production build passed with an existing Heritage CSS alignment warning.

Chrome checked invitations, password setup, role dashboards and logout against isolated accounts. Dashboards fit 390px and 1280 or 1440px widths. Public checks covered home, shop, Kaju, both product types, cart, checkout, tracking, contact, story, farming, heritage and gallery. Both products appeared together in the cart. Local counts remained at 7 products, 11 orders and 2 enquiries.

[Store](public.png) · [Mobile store](public-mobile.png) · [Login](login.png) · [Owner](owner.png) · [Mobile owner](owner-mobile.png) · [Manager](manager.png) · [Mobile manager](manager-mobile.png) · [Staff](staff.png) · [Mobile staff](staff-mobile.png) · [Products](products.png) · [Team](team.png) · [Activity](activity.png)

## Deployment checklist

1. Back up PostgreSQL and rotate previously shared credentials. Configure DJANGO_DEBUG=False, a strong DJANGO_SECRET_KEY, DJANGO_ALLOWED_HOSTS and production database settings.
2. Set PORTAL_ORIGIN to the HTTPS storefront origin and include it in CORS_ALLOWED_ORIGINS. Set NEXT_PUBLIC_API_URL to the Django HTTPS URL ending in /api before building Next.js.
3. Configure EMAIL_HOST, EMAIL_PORT (587 for STARTTLS), EMAIL_HOST_USER, EMAIL_HOST_PASSWORD and DEFAULT_FROM_EMAIL. Verify delivery before inviting staff.
4. Run python manage.py migrate against the intended database. Confirm the owner has a unique email. For new installations use python manage.py createsuperuser.
5. Deploy Django first, then Next.js. Verify login, logout, invitation, reset and anonymous denial over HTTPS. Configure shared throttle storage for multiple workers and rate limiting at the trusted edge. The local cache is process-specific and proxied users can share a source address.

Email was captured locally. Live SMTP, hosted PostgreSQL, real payments, external WhatsApp delivery and production deployment were outside verification. Browser checks used Chrome emulation.
