---
name: Cache Implementation Phases
overview: Configure WPGraphQL Smart Cache headers (Phase 2), switch frontend to GET queries (Phase 3), then test end-to-end.
todos:
  - id: phase1-enable
    content: "BLOCKED: Redis Object Cache plugin causes closure serialization crash with WPGraphQL. Skipped."
    status: pending
  - id: phase2-configure
    content: "Configure WPGraphQL Smart Cache: max-age 600, 'Use Object Cache' OFF, Saved Queries Public"
    status: completed
  - id: phase3-get-queries
    content: "Add `preferGETQueries: true` to default graphql-client config in nuxt.config.ts"
    status: completed
  - id: phase3-fix-doc
    content: Update cache-implementation.md with corrected info and lessons learned
    status: completed
  - id: phase4-test
    content: "Test: verify GET requests in Network tab + Cache-Control headers"
    status: pending
isProject: false
---

# Cache Implementation Plan (Revised)

## Phase 1: Redis Object Cache -- SKIPPED
**Status:** Cancelled. The Redis Object Cache plugin (Till Kruss) causes `Serialization of 'Closure' is not allowed` errors because WPGraphQL stores closures in the object cache. `WP_REDIS_IGNORED_GROUPS` did not resolve it. Redis itself is healthy (PONG, no auth, PHP extension installed). This can be revisited later if a compatible version is released.

---

## Phase 2: Configure WPGraphQL Smart Cache (WordPress Admin)
**Status:** Plugin already installed and active. Needs settings review.

1. Go to **GraphQL > Settings > Cache**:
   - Set "Cache-Control max-age" to `600` (10 minutes)
   - **"Use Object Cache" must stay OFF** (causes closure crash with Redis)
   - Save
2. Go to **GraphQL > Settings > Saved Queries**:
   - Set "Allow/Deny Mode" to **Public**
   - Save

Even without "Use Object Cache", the plugin still adds `Cache-Control: max-age=600` response headers to GraphQL responses. This is what makes GET requests cacheable by browsers and CDNs.

---

## Phase 3: Frontend -- Switch Queries to GET ([nuxt.config.ts](woonuxt_base/nuxt.config.ts))

Single line addition -- add `preferGETQueries: true` to the default client:

```typescript
'graphql-client': {
  clients: {
    default: {
      host: process.env.GQL_HOST || 'http://localhost:8080/graphql',
      preferGETQueries: true,   // send queries as GET for cacheability
      headers: { ... },
      fetchOptions: { ... },
    },
  },
},
```

**Corrections from original doc:**
- `useGETForQueries` does not exist in `nuxt-graphql-client` -- correct option is `preferGETQueries`
- `persistQuery` is not supported (Apollo-only) -- skip entirely

---

## Phase 4: Testing

- **Frontend test:** Browser DevTools > Network > filter "graphql":
  - Requests should be **GET** (not POST)
  - Response headers should include `Cache-Control: max-age=600`
  - Second load of same page should be faster (browser cache hit)

---

## Phase 5 (Later, Optional): Nitro Redis Page Caching
Switch `nitro.storage.cache` from `lruCache` to `redis` (db:1). Separate effort requiring frontend Docker network access to Redis.

---

## Lessons Learned
- Redis Object Cache plugin is incompatible with WPGraphQL (closure serialization)
- `nuxt-graphql-client` uses `graphql-request`, not Apollo -- different config options
- WPGraphQL Smart Cache works without Redis object cache -- HTTP headers are the key mechanism
