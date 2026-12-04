# Bug report
| ID | Severity | Location | Evidence and original cause | Status and verification |
|---|---|---|---|---|
| 01 | P0 | Management API and tracking | Model viewsets granted public operations; tracking reused the full order search. | Fixed in local working tree. Staff-only management, scoped tracking, permission assertions and signed-in management tests. |
| 02 | P0 | Repository and Docker contexts | Local environment files and the customer database were tracked and eligible for image copying. | Ongoing release blocker. Removed from index and builds. Historical exposure assessment and credential rotation require the owner. |
| 03 | P0 | Frontend dependencies | Production dependency audit flagged two packages, including a critical advisory. | Fixed. Patched versions passed build and npm production audit. |
| 04 | P1 | Checkout delivery and pricing | Order creation used generic model fields without enforcing directory membership or catalogue prices. | Fixed. Synthetic checkout rejected an outside-state PIN and stale price and accepted the correct price and PIN. |
| 05 | P1 | Stock and retry handling | Checkout sent product_id while inventory used id. Insufficient-stock lines could be skipped, and repeated submission created another order. | Fixed for the website checkout. Conditional reservations, atomic rollback and idempotent replay passed SQLite tests. Production PostgreSQL contention still requires testing. |
| 06 | P1 | Media uploads | Both upload paths allowed writes without a staff gate and relied on filename extensions. | Fixed. Unified staff-only handling and checked an actual PNG write in a temporary directory. |
| 07 | P1 | Dashboard session | A signed bearer token could remain valid after logout. | Fixed. Session binding and regression test covering login, management action, logout and verify. |
| 08 | P2 | Store provider | Initial client effects wrote defaults before cart and language hydration completed. | Fixed. Browser refreshed with two dozen Alphonso, preserved English and displayed ₹4,400. |
| 09 | P2 | Product SEO | Missing product rendered a successful page; product title and metadata were generic. | Fixed. Unknown slug returns HTTP 404. Product pages supply catalogue metadata and structured offers. |
| 10 | P2 | Compose defaults | Sample phone and email differed from the storefront business details. | Fixed in configuration. Docker runtime verification outstanding. |
| 11 | P2 | General dashboard settings | Save handler only displayed a success toast. Refresh discarded edits. | Partially fixed. The screen now explains its limitation and no longer claims a successful update. Persistent business settings and their consumers remain outstanding. |
| 12 | P2 | Language coverage | English checkout generated a Marathi WhatsApp order. Dashboard copy also mixes both languages. | Partially fixed. Checkout now builds order and payment messages in the selected language. Full editorial and dashboard translation review remains outstanding. |

Nine findings are fixed in the local implementation and three remain open or partially fixed. Release verification gaps are listed separately in the final report.
