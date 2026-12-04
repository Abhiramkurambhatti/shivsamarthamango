# Test plan
Exercise home, shop, product detail, heritage, story, farming, gallery, contact, cart, checkout, tracking, mango experience and dashboard routes. Check titles, navigation, images, language, cart persistence and viewport overflow at 375, 768 and 1440 pixels. Use synthetic transactions only for order creation, stock, checkout validation, duplicate submission and admin CRUD. Verify malformed, rural, urban, outside-state and whitespace PIN inputs. Review API permissions, upload handling, migrations and production settings. Online gateway tests are inapplicable to manual WhatsApp payments.

## Executed cases
| Suite | Planned | Passed | Failed | Blocked |
|---|---:|---:|---:|---:|
| Chrome, 14 routes × 13 widths × 2 language settings | 364 | 364 | 0 | 0 |
| WebKit, 14 routes × 2 widths × 2 language settings | 56 | 56 | 0 | 0 |
| Firefox, same matrix as WebKit | 56 | 0 | 0 | 56 |
| Django and integrated Chrome checkout | 15 | 15 | 0 | 0 |
| **Total** | **491** | **435** | **0** | **56** |

Each route case checks the expected HTTP status, a page title, horizontal overflow and missing image alt attributes. Language-state checks apply on storefront routes. The detailed measurements are in chromium.jsonl and webkit.jsonl. This matrix does not establish translation quality or complete visual alignment. Firefox Nightly exited before opening the profile in both the default and alternate temporary directories.

The named Django test methods and assertions are in backend/store/tests.py and backend/store/test_browser.py. To reproduce, run the frontend locally, install playwright-core and Chrome in the test environment, set NODE_PATH if installed outside the project, and run QA_BROWSER=1 USE_SQLITE=True .venv/bin/python manage.py test store from backend. The integrated test expects the existing local Alphonso storefront configuration, then routes all order requests to the disposable Django test server. Production build, audit tools, Lighthouse and PIN directory reconciliation are additional checks outside the case totals.
