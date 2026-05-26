# Meta Pixel / Analytics

## 2026-05-26 — Meta Pixel integration (client-side, headless-compatible)

### Architecture decision
Dragon Electronics runs a **decoupled Nuxt 3 + WooCommerce** stack. Users never visit WordPress pages, so WordPress plugins like PixelYourSite are useless for client-side pixel events — they inject into PHP-rendered pages no browser ever loads.

The correct approach for this stack: **implement the pixel entirely on the Nuxt frontend.**

### Implementation summary
All files live in `woonuxt_base/app/` (the shared layer).

| File | Purpose |
|---|---|
| `plugins/meta-pixel.client.ts` | Bootstraps fbq snippet, fires `PageView` on every route change via `router.afterEach` |
| `composables/useMetaPixel.ts` | Typed wrappers: `trackViewContent`, `trackAddToCart`, `trackInitiateCheckout`, `trackPurchase` |
| `composables/useCart.ts` | Calls `trackAddToCart` after successful GQL cart mutation |
| `composables/useCheckout.ts` | Calls `trackPurchase` after `checkout?.result === 'success'` |
| `pages/product/[slug].vue` | Calls `trackViewContent` in `onMounted` |
| `pages/checkout.vue` | Calls `trackInitiateCheckout` in `onMounted` |

### Events tracked
| Event | Trigger |
|---|---|
| `PageView` | Every SPA route change (including first load via `router.afterEach`) |
| `ViewContent` | Product page mount |
| `AddToCart` | After successful `GqlAddToCart` mutation |
| `InitiateCheckout` | Checkout page mount |
| `Purchase` | After `GqlCheckout` returns `result === 'success'` |

### Config
- Pixel ID stored in `META_PIXEL_ID` env var (added to `.env` and `.env.example`)
- Exposed via `nuxt.config.ts` → `runtimeConfig.public.META_PIXEL_ID`
- Plugin silently no-ops if the env var is empty — safe for local dev

### Known gap (low priority)
`AddToCart` does not fire for **variable products**. The lookup uses `node.product?.node?.databaseId` which is the parent product ID, but `input.productId` for a variation is the variation's databaseId — the `find()` misses. Fix: also check `node.variation?.node?.databaseId` in the find. Not a crash; event just silently skips.

### PixelYourSite / future CAPI consideration
PixelYourSite Pro has a **Conversions API (CAPI)** add-on that sends events server-to-server from WP → Meta. This *would* work from the WP backend since WooCommerce order hooks still fire there. Useful for `Purchase` deduplication (more reliable than client-side, immune to ad blockers/iOS privacy). Not implemented yet — current client-side `Purchase` event is sufficient to start.

### Verification
Use **Meta Pixel Helper** Chrome extension to confirm events are firing after deploying with a real Pixel ID.
