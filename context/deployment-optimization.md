# Deployment Optimization — Learnings & Decisions

## 2026-04-23 — Dokploy Build Optimization (Nixpacks → Dockerfile)

### Problem
Nuxt frontend build on Dokploy took 3m03s using Nixpacks auto-detection. Breakdown:
- Nix environment setup (download Node/npm/OpenSSL): ~40s
- `npm ci` (no cache, `googleapis` at 190MB): ~76s
- `nuxt build` (devtools enabled, sourcemaps): ~53s
- Docker image export (no multi-stage): ~9s

### What Was Done
1. **Switched from Nixpacks to custom multi-stage Dockerfile** (`woonuxt_base/Dockerfile`)
   - BuildKit cache mount for npm (`--mount=type=cache,target=/root/.npm`)
   - Two-stage build: builder (Node Alpine + deps + build) → runner (Node Alpine + `.output` only)
   - `GQL_HOST` and `APP_HOST` passed as build args (needed for GraphQL codegen introspection)
   - Final image: 270MB vs 600MB+ with Nixpacks

2. **Replaced `googleapis` (190MB) with `@googleapis/drive` (2.2MB)**
   - Only Google Drive API was used (in `server/utils/googleDrive.ts`)
   - Import changed from `google` namespace to scoped `drive` + `auth` exports
   - Saves ~185MB from npm install

3. **Created `woonuxt_base/.dockerignore`**
   - Excludes `node_modules`, `.nuxt`, `.output`, `.cache`, `.env`
   - Docker context dropped from hundreds of MB to 15.8MB

4. **`nuxt.config.ts` optimizations**
   - Devtools: `enabled: true` → `enabled: process.env.NODE_ENV === 'development'`
   - Source maps disabled for production: `sourcemap: false`

5. **Node version bumped** — `.nvmrc` from `20.10.0` to `22.14.0` (satisfies Nuxt 3.18.1's `>=22.12.0`)

### Result
- First cold build: **1m08s** (from 3m03s — 63% reduction)
- Subsequent builds (deps unchanged): expected ~40-50s (npm ci fully cached)

### Constraints Discovered
- **GraphQL codegen needs network access at build time** — `nuxt-graphql-client` introspects the schema from `GQL_HOST` during `nuxt prepare`. The Docker build must reach the production GraphQL endpoint. Both `GQL_HOST` and `APP_HOST` are required as build args (the Origin header is checked by WordPress CORS).
- **`manualChunks` in `vite.build.rollupOptions.output` is silently ignored by Nuxt 3** — Nuxt overrides rollup's output config internally. Chunk splitting would require `vite:extendConfig` hook or dynamic imports. The 1.7MB chunk is `mapbox-gl`.
- **Dokploy settings order matters** — push Dockerfile to repo first, then switch Dokploy from Nixpacks to Dockerfile. Otherwise the build fails looking for a Dockerfile that doesn't exist yet.

### Architecture Notes
- Dokploy deploys the Nuxt frontend as a standalone Application (not part of docker-compose)
- Build path in Dokploy: `/woonuxt_base` — the Dockerfile lives inside this directory
- The GitHub Actions workflow (`deploy.yml`) is a separate deploy path (SSH + PM2) for the VPS — it's independent from Dokploy
- WordPress/WooCommerce backend runs via `docker-compose.yml` at repo root (MySQL + Redis + WordPress with Apache)
