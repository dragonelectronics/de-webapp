# Performance Audit — Learnings & Decisions

## 2026-09-29 — WP CPU from getProducts first: 9999

Backend (`de-migrate-wp`) hit ~97% CPU after Cloudflare came back. Apache logs showed browser GET `/graphql` with `getProducts` and no `first`, so the schema default `9999` applied. Fragments also pull 100 variations + 20 gallery images. CORS OPTIONS doubled every client call (`www` → `be`).

Dokploy Logs tab was empty because `docker logs` stalls; `tail` the container json log instead. Do not enable `WORDPRESS_DEBUG` for this.

Fix: default `$first` is now 150; category pages pass `first: 150` explicitly.

---

## 2026-04-22 — First Performance Audit

### What Was Done
- Moved Inter font from external Google Fonts CDN to local `@nuxtjs/google-fonts` module (in `nuxt.config.ts`)
- Removed redundant `@vueuse/core` eager pre-import from `init.ts`
- Parallelized homepage data fetching: 7 requests (categories, brands, 5 carousels) now fire via `Promise.all` instead of serial
- Fixed SSR shared state: `allProducts` in `useProducts.ts` changed from module-level `let` to `useState()` (request-scoped)
- Deleted dead `useCache.ts` (imported `ioredis` which wasn't in `package.json`, tried Redis from browser)
- Removed dead `featureTags` computed from `ProductCardAlternate.vue`

### What Was Reverted / Avoided
- **SmoothScroll CDN removal** — reverted. The library (`smoothscroll/1.5.1`) provides global smooth scroll physics, not just anchor navigation. Removing it kills scroll feel across the entire app. Keeping it.
- **NuxtImg for static images** — reverted. The `ipx` provider can't process already-optimized `.avif` files (renders black squares) and guessed dimensions distort the banner. Use native `<img>` with `loading`/`fetchpriority`/`decoding` attributes instead for static assets.
- **Server-side pagination on category pages** — was tried before this audit and didn't work. Skipped.
- **Duplicate favicon links** — ignored, low impact.

### Constraints Discovered
- `ProductCard.vue` is unused — only `ProductCardAlternate.vue` is used across the app
- `@nuxt/image` (`NuxtImg`) works for remote WordPress images but NOT for local static `.avif`/`.png` files in `public/` — `ipx` processing fails silently or produces broken output
- The `SmoothScroll` CDN library has side effects beyond its selector — it modifies global scroll behavior

### Still Open (Not Yet Addressed)
- Homepage hero banner is a `.png` — should be converted to `.avif` at the source file level (not via ipx)
- `max-height` CSS animation in `app.vue` is CPU-bound (low priority)
- 5 carousel GQL requests are now parallel but still 5 separate requests — could be consolidated into a single query if the GraphQL schema supports fetching by multiple ID sets
