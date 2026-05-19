# Caching Strategy — Learnings & Decisions

## 2026-05-19 — Dev cache reset (Windows PowerShell)

Run from `woonuxt_base` when Nuxt/Vite behaves stale after config or dependency changes:

```powershell
cd woonuxt_base
Remove-Item -Recurse -Force .nuxt, .output, .data, node_modules\.cache -ErrorAction SilentlyContinue
npm cache clean --force
npx nuxt prepare
npm run dev
```

Full reset (if still broken): delete `node_modules`, then `npm install`. Root `package.json` has a minimal `npm run clean` that only removes `.nuxt`.

**SEO files:** `nuxt.config.ts` sets `/sitemap.xml` and `/robots.txt` to `cache: false` — do not re-enable SWR on those paths.

---

## 2026-05-01 — IPX Buffer Bug Fixed, SWR Fully Working

### The Bug
Nitro has an open bug ([nitrojs/nitro#1894](https://github.com/nitrojs/nitro/issues/1894)) where SWR caching serializes binary Buffer responses (like images from `/_ipx/`) as JSON: `{"type":"Buffer","data":[137,80,...]}`. On cache hit, this JSON is returned instead of the image, breaking all images site-wide.

This affected us because `@nuxt/image` (IPX) serves processed images via `/_ipx/**`, and our `/**` SWR rule cached those responses.

### What Was Tried (and failed)
- `'/_ipx/**': { swr: false }` — did NOT prevent caching (known issue, [nuxt/nuxt#27307](https://github.com/nuxt/nuxt/issues/27307))
- `'/_ipx/**': { swr: false, cache: false }` — partially worked per danielroe's suggestion, but images still intermittently broken in our setup
- `ipx.maxAge: 86400` in image config — no effect
- `res.writeHead()` / `res.end()` direct write in middleware — broke ALL images (H3 doesn't recognise the response as handled)
- Static-only route rules (`/`, `/shop`, `/brand/**`) — images worked but no category/product page caching

### What Fixed It
**Nitro plugin** (`server/plugins/fix-ipx-buffer.ts`) that hooks into `beforeResponse`. When SWR serves a cached `/_ipx/` response as serialized JSON Buffer, the plugin detects it and converts it back to binary before reaching the client.

```
Route rules:
  '/**':                          { swr: 300 }     — 5 min cache, all public pages
  '/my-account/**':               { swr: false }   — user-specific, never cache
  '/checkout/**':                  { swr: false }   — user-specific, never cache
  '/cart':                         { swr: false }   — user-specific, never cache
  '/api/**':                       { swr: false }   — POST endpoints, never cache
  '/checkout/order-received/**':   { ssr: false }   — client-only (pre-existing)
  '/order-summary/**':             { ssr: false }   — client-only (pre-existing)

Storage:
  cache: driver: lruCache, max: 500 entries
```

### Performance Results

#### Original k6 test (from VPS, 2026-04-30)
- Max VUs: 3,000 (up from 30 without cache — 100x improvement)
- Throughput: 181 req/s (up from 1.6 req/s)
- WordPress CPU: 20% peak (down from 150%)
- Success rate: 99.99% at 3,000 VUs
- Cached response floor: ~300ms

#### Estimated concurrent user capacity
- **~3,000 concurrent users** based on stress test
- Real peak traffic: 15-30 concurrent users (from Google Analytics)
- **Headroom: ~100-200x over real peak traffic**

### Architecture Notes
- SWR caching is in-process (Nitro server memory). No external cache service.
- `lruCache` driver from `unstorage` (already a Nitro dependency). No new packages.
- Cache is per-Nitro-instance. Each instance has its own cache if horizontally scaled.
- The IPX buffer fix plugin is a workaround for an upstream Nitro bug. Monitor [nitrojs/nitro#1894](https://github.com/nitrojs/nitro/issues/1894) and [nitro PR #3580](https://github.com/nitrojs/nitro/pull/3580) for a proper fix — once merged, the plugin can be removed.
- The `wordpress-images.ts` middleware proxies both `/wp-content/uploads/` and `/_ipx/` requests to the WordPress backend because IPX cannot reach `be.dragonelectronics.net` from inside the Docker container.

### Decisions Made
- **No Redis for Nuxt caching** — has caused bugs previously (stale WooCommerce sessions). In-memory LRU is simpler and sufficient for single-node VPS.
- **5 min SWR duration** — new products/price changes take up to 5 min to appear on cached pages. Acceptable tradeoff.
- **500 max LRU entries** — bounds memory on 3.8GB VPS. Evicts least-recently-used routes when full.
- **Keep IPX** — despite the bug, the buffer fix plugin works reliably. IPX provides webp/avif conversion and responsive images.
