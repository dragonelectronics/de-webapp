# Go-Live Deployment Guide

## Domains
- Frontend: `dragonelectronics.mu`
- Backend (WordPress): `be.dragonelectronics.mu`

> **Phase note**: For the first ~2 weeks after go-live, the old backend `be.dragonelectronics.net` can remain in use. See [Phase 1 vs Phase 2](#phase-1-frontend-cutover-only) below.

---

## Phase 1 — Frontend Cutover Only
> Use when switching frontend to `dragonelectronics.mu` while keeping `be.dragonelectronics.net` as backend.

### Code / Env Changes
| What | Value |
|---|---|
| `APP_HOST` | `https://dragonelectronics.mu` |
| `GQL_HOST` | `https://be.dragonelectronics.net/graphql` (unchanged) |
| `WORDPRESS_URL` | `https://be.dragonelectronics.net` (unchanged) |

### Backend (be.dragonelectronics.net) — must update even in Phase 1
- [ ] **CORS**: Add `https://dragonelectronics.mu` to allowed origins (WordPress CORS config / plugin)
- [ ] **WPGraphQL Social Login plugin**: Update the frontend redirect URI from old domain → `https://dragonelectronics.mu/oauth/login/[provider]`

### OAuth Provider Consoles
- [ ] **Google Cloud Console** → APIs & Services → Credentials → OAuth Client → Authorized redirect URIs: add `https://dragonelectronics.mu/oauth/login/google`
- [ ] Repeat for each other active provider (Facebook, etc.): `https://dragonelectronics.mu/oauth/login/[provider]`
- > Keep old `.net` redirect URIs active until Phase 2 so staging/old domain doesn't break

### Infrastructure
- [ ] DNS: Point `dragonelectronics.mu` to VPS IP
- [ ] SSL: Let's Encrypt certificate for `dragonelectronics.mu`
- [ ] Legacy Assets (Dokploy): Update Traefik label `Host()` from `dragonelectronics.net` → `dragonelectronics.mu`

---

## Phase 2 — Full Backend Cutover
> Use when migrating backend to `be.dragonelectronics.mu`.

### Code / Env Changes
| What | Value |
|---|---|
| `APP_HOST` | `https://dragonelectronics.mu` |
| `GQL_HOST` | `https://be.dragonelectronics.mu/graphql` |
| `WORDPRESS_URL` | `https://be.dragonelectronics.mu` |
| `CONTACT_EMAIL` | `support@dragonelectronics.mu` |
| `SERVICE_EMAIL` | `service@dragonelectronics.mu` |

### Hardcoded Defaults to Update
| File | What |
|---|---|
| `woonuxt_base/nuxt.config.ts` L81-82 | `image.domains` |
| `woonuxt_base/nuxt.config.ts` L185, 203 | `CONTACT_EMAIL` fallback |
| `woonuxt_base/nuxt.config.ts` L202 | `WORDPRESS_URL` fallback |
| `woonuxt_base/Dockerfile` L5-6 | `GQL_HOST` and `APP_HOST` ARG defaults |
| `woonuxt_base/server/api/contact.post.ts` L47 | Fallback email |
| `woonuxt_base/server/api/service-request.post.ts` L138 | Fallback email |
| `woonuxt_base/server/middleware/wordpress-images.ts` L19, 29 | Hardcoded `be.dragonelectronics.net` |
| `nginx.conf` L21, 29, 32-33 | `server_name` and SSL cert paths |
| `ecosystem.config.js` L11 | `APP_HOST` |
| `.github/workflows/deploy.yml` L100-102 | Health check URLs |

### WordPress (be.dragonelectronics.mu)
- [ ] DB: Update `wp_options` → `siteurl` and `home` to `https://be.dragonelectronics.mu`
- [ ] CORS: Allow `https://dragonelectronics.mu` as origin
- [ ] `wp-config.php`: Update `COOKIE_DOMAIN` define → `be.dragonelectronics.mu`
- [ ] **Headless Login plugin** → Cookies tab → `COOKIE_DOMAIN` field → `be.dragonelectronics.mu`
- [ ] **WPGraphQL Social Login plugin**: Verify redirect URI is `https://dragonelectronics.mu/oauth/login/[provider]`

### OAuth Provider Consoles
- [ ] No new redirect URIs needed (already added in Phase 1)
- [ ] Remove old `.net` redirect URIs once fully decommissioned

### Infrastructure
- [ ] DNS: Point `be.dragonelectronics.mu` to VPS IP
- [ ] SSL: Let's Encrypt certificate for `be.dragonelectronics.mu`
- [ ] Dokploy build args: Update `GQL_HOST` and `APP_HOST`

---

## Cookie Domain Reference
The cookie domain must always match the **backend** subdomain exactly (no leading dot).

| Phase | `COOKIE_DOMAIN` value |
|---|---|
| Phase 1 (old backend) | `be.dragonelectronics.net` (no change needed) |
| Phase 2 (new backend) | `be.dragonelectronics.mu` |
