# Promo page

## 2026-11-19 — Black Friday promo replaces nov-pick

- Reusable curated listing lives at `/promo` (`woonuxt_base/app/pages/promo.vue`).
- Same pattern as former `/nov-pick`: hardcoded `PROMO_IDS` via `getProducts` `include`, Filters + OrderBy + ProductGrid.
- `/nov-pick` and `/nov-pick/**` 301 → `/promo`.
- Homepage top banners: `opts_mob/desk.webp` then `bfp_mob/desk.webp` CTA → `/promo`.
- To refresh a promo: swap banner assets, update `PROMO_IDS` (SKU→databaseId), optionally change page title/SEO copy.
- Black Friday SKU match: 130/131 resolved. Missing published product: `29U511A`.
