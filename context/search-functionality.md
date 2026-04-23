# Search Functionality — Learnings & Decisions

## 2026-04-23 — Model Number Search & Cleanup

### What Changed

- **Model number search** now works via a PHP `posts_search` filter on the WordPress backend that extends WP search to include the `product_model` meta field
- **Client-side filter** (`searchProducts` in `useSearch.ts`) also checks `sku` and `product_model` meta for the `/products` listing page
- **Added 250ms debounce** to `AutocompleteSearch.vue` input handler
- **Fixed `useState` initialization** — `searchQuery` now seeds from `route.query.search` via the `useState` initializer (runs once) instead of re-assigning on every composable call
- **Removed dead code** — unused `selectSuggestion` function in `AutocompleteSearch.vue`
- **Removed unused `ProductSearch.vue`** reference — component exists but is not used anywhere (legacy)

### Architecture

| Layer | Mechanism | Searches by |
|---|---|---|
| Autocomplete (server) | `GqlGetProductsForSearch` → WP `search` param | Title, content, excerpt, `product_model` meta (via PHP filter) |
| Product listing (client) | `searchProducts()` filters `allProducts` | `name`, `sku`, `product_model` meta |

### Key Decisions

- **PHP filter over GraphQL schema changes**: WPGraphQL doesn't expose `metaQuery` on product queries. `idType: SKU` only does exact match (not partial). The `posts_search` filter was the only viable server-side approach.
- **`posts_search` regex**: The filter uses `preg_replace('/\)\)\)/', ..., $search, 1)` to inject `OR` inside the search clause. Must match the **first** `)))` — not end-of-string — because WP appends password clauses after the search group.
- **No `$fetch` replacement needed**: The `useAsyncData` mounting error from the earlier session did not reproduce. `GqlGetProductsForSearch` works fine client-side in the current setup.

### WooCommerce Product Meta Structure

```
key: 'product_model',  value: 'VENEZIA'        ← the model name (searchable)
key: '_product_model',  value: 'field_630f61eff5e21'  ← ACF field reference (ignore)
```

### File Locations

- **Search Composable:** `woonuxt_base/app/composables/useSearch.ts`
- **Search Component:** `woonuxt_base/app/components/shopElements/AutocompleteSearch.vue`
- **GraphQL Query:** `woonuxt_base/app/queries/getProductsForSearch.gql`
- **PHP Filter:** WordPress theme `functions.php` (extends `posts_search` for `product_model` meta)

### Dead Code (cleanup candidates)

- `woonuxt_base/app/components/shopElements/ProductSearch.vue` — older search component, not imported anywhere

## 2026-04-23 — Search Component Issues & Fixes (earlier session)

### Issues Discovered & Resolved

1. **Search Suggestions Dropdown Positioning** — fixed with `top: 100%` and `z-index: 9999` in `AutocompleteSearch.vue`
2. **Chrome Autocomplete Blue Background** — fixed with `-webkit-autofill` CSS override (`box-shadow: 0 0 0 30px white inset`)
3. **Search Persistence Across Pages** — state uses `useState` (global) so it persists; initialization was the issue (now fixed)
