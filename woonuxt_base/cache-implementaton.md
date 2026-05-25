# Cache Implementation Guide

## Current Status (May 2026)

| Phase | Status | Notes |
|-------|--------|-------|
| Phase 1: Redis Object Cache | SKIPPED | Closure serialization crash with WPGraphQL |
| Phase 2: WPGraphQL Smart Cache | DONE | max-age 600, Use Object Cache OFF, Saved Queries Public |
| Phase 3: Frontend GET Queries | DONE | `preferGETQueries: true` in nuxt.config.ts |
| Phase 4: Nitro Redis Page Cache | NOT STARTED | Optional future improvement |

---

## Phase 1: Redis Object Cache (WordPress) -- SKIPPED

The Redis Object Cache plugin (Till Kruss) causes `Serialization of 'Closure' is not allowed` errors because WPGraphQL stores closures in the WordPress object cache. `WP_REDIS_IGNORED_GROUPS` did not resolve it.

**Infrastructure is healthy** -- Redis container is running, PHP redis extension installed, TCP connectivity confirmed. The issue is purely a plugin compatibility problem. Can be revisited if a compatible version is released.

---

## Phase 2: WPGraphQL Smart Cache (Backend)

**Plugin:** WPGraphQL Smart Cache (already installed and active)

**Settings (GraphQL > Settings > Cache):**
- Cache-Control max-age: `600` (10 minutes)
- Use Object Cache: **OFF** (causes closure crash with Redis)

**Settings (GraphQL > Settings > Saved Queries):**
- Allow/Deny Mode: **Public**

This adds `Cache-Control: max-age=600` headers to GraphQL responses, making them cacheable by browsers and CDNs.

---

## Phase 3: Frontend GET Queries

**File:** `nuxt.config.ts` > `runtimeConfig.public['graphql-client']`

Added `preferGETQueries: true` to the default client config. This sends all GraphQL queries as GET requests (mutations remain POST automatically).

**Important corrections from original plan:**
- `useGETForQueries` does NOT exist in `nuxt-graphql-client` -- correct option is `preferGETQueries`
- `persistQuery` is NOT supported by `nuxt-graphql-client` (Apollo-only feature)
- The project uses `nuxt-graphql-client` v0.2.36+ which is based on `graphql-request`, not Apollo

---

## Phase 4: Nitro Redis Page Caching (Optional, Future)

Switch `nitro.storage.cache` from `lruCache` to `redis` (db:1). Requires the frontend Docker container to reach the Redis service on the same network.

---

## Infrastructure Notes

- **VPS:** Dokploy with DEbackend (WordPress + Redis) and DE-WebApp (Nuxt)
- **Redis container:** `debackend-wp-15perm-redis-1`, no auth, port 6379
- **Redis hostname from WP container:** `redis`
- **wp-config.php** has `WP_REDIS_HOST`, `WP_REDIS_PORT`, `WP_REDIS_TIMEOUT`, `WP_REDIS_READ_TIMEOUT`, `WP_REDIS_PERSISTENT` defined
- **wp-config.php** also has `WP_REDIS_IGNORED_GROUPS` defined (can be cleaned up since Phase 1 is skipped)
