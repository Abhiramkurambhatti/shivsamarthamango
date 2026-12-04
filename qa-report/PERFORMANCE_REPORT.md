# Performance and accessibility
Lighthouse 13.7.0, one local mobile homepage run on the production build, scored 97 performance, 100 automated accessibility and 63 SEO. LCP was 1.9 s, CLS was 0 and total blocking time was 0 ms. The failed SEO audit was crawlability. The local preview blocks indexing until the public origin is configured. Production build output reported 103 kB shared first-load JavaScript.

Separate Chrome measurements on a 390 px local viewport:

| Page | LCP | CLS | Language button interaction |
|---|---:|---:|---:|
| Home | 404 ms | 0.00024 | 40 ms |
| Shop | 512 ms | 0.00428 | 40 ms |
| Alphonso | 548 ms | 0.00253 | 56 ms |

Single samples on loopback. The interaction measurement is one event, not a field INP percentile. Twelve local reads per endpoint gave median response times of 0.46 ms for health, 1.13 ms for products and 0.45 ms for PIN availability. The public asset tree occupies 126 MB on disk, including 82 MB in the mango image directory. Actual transfers vary by route and scroll position. Post-deployment mobile field data and load testing are required for production latency targets.
