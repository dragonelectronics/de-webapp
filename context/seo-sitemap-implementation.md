# SEO — Sitemap, Robots & Route Protection

## 2026-05-19 — NK SEO implementation (branch `feature/nk-seo-implementation`)

### Problem

Catch-all category routes (`/:categorySlug`) and `default-listing-sort.global.ts` hijacked `/sitemap.xml` and `/robots.txt` before Nitro could serve them.

### Solution (layered)

1. **Nitro server middleware** — `woonuxt_base/server/middleware/00.seo-files.ts` serves `/sitemap.xml` and `/robots.txt` before the Vue router runs.
2. **Slug regex** — `pages:extend` uses `[^./]+` for category slugs so paths with dots (e.g. `sitemap.xml`) are not category routes.
3. **Listing middleware** — `default-listing-sort.global.ts` skips SEO file paths (`isSeoFilePath`).
4. **Category page validate** — `product-category/[slug].vue` rejects `isProtectedRouteSlug(slug)`.
5. **Route protection** — `route-protection.global.ts` aborts navigation when a protected slug hits `product-category-page`.

### Key files

| File | Role |
|------|------|
| `server/middleware/00.seo-files.ts` | Production sitemap + robots responses |
| `server/utils/get-sitemap-urls.ts` | GraphQL → URL list (products paginated, categories/brands on first page) |
| `server/utils/sitemap-xml.ts` | XML builder |
| `server/utils/robots-txt.ts` | Plain-text robots (keep `DISALLOW_PATHS` in sync with `nuxt.config.ts` `robots.disallow`) |
| `server/api/__sitemap__/urls.ts` | Source for `@nuxtjs/seo` module (`defineSitemapEventHandler`) |
| `app/config/sitemap-static-routes.ts` | Static marketing URLs |
| `app/config/protected-route-slugs.ts` | Slugs that must not be product categories |
| `app/utils/build-product-path.ts` | Shared product URL builder (sitemap + `useHelpers.generateProductUrl`) |

### `nuxt.config.ts` notes

- Module: `@nuxtjs/seo` (bundles sitemap + robots modules).
- `site.url` / `public.FRONT_END_URL` from `APP_HOST` (default `https://dragonelectronics.mu`).
- Sitemap **excludes** `/shop`, cart, checkout, account, oauth, wishlist, order-summary.
- Nitro route rules: `/sitemap.xml`, `/robots.txt`, `/__sitemap__/**` → `swr: false`, `cache: false`, `appMiddleware: false`.

### Dual sitemap paths (intentional redundancy)

- **Live traffic**: Nitro middleware builds XML via `getSitemapUrls()`.
- **Module**: `sitemap.sources: ['/api/__sitemap__/urls']` — same data, used by `@nuxtjs/seo` internals; safe to keep unless consolidating later.

### Post-deploy checklist

- [ ] `APP_HOST` = canonical production URL (no trailing slash); staging uses staging URL.
- [ ] Verify `https://{domain}/sitemap.xml` and `/robots.txt` return 200 with correct content.
- [ ] Submit sitemap in Google Search Console.
- [ ] Spot-check product URLs in sitemap match hierarchical routes (`/parent/child/product` or `/category/product`).
- [ ] Watch logs for `[sitemap] Failed to load dynamic WooCommerce URLs` (GQL down → static URLs only).

### Known gaps / follow-ups (non-blocking)

- **`PROTECTED_ROUTE_SLUGS`** — marketing slugs in sitemap (`careers`, `service-request`, `commercial-aircon`, etc.) are not in the protected list; a Woo category with the same slug could collide. Extend list when hardening.
- **Category/brand cap** — GraphQL uses `productCategories(first: 100)` and `productBrands(first: 100)` on first product page only; paginate if catalog grows past 100.
- **`/uncategorized/{slug}`** — products without categories; no dedicated route (would match category slug `uncategorized`). Confirm count in WP.
- **`/shop`** — excluded from sitemap; canonical on `categories.vue` is `/shop`; category discovery is `/{slug}` only.
- **`lastmod`** — not in custom XML yet; optional SEO polish.
- **Robots disallow** — duplicated in `nuxt.config.ts` and `server/utils/robots-txt.ts`; single exported list would prevent drift.

### Product meta

- Products still use `SEOHead.vue` (manual `<Head>`); other pages use `useSeoMeta`. Both patterns coexist.
