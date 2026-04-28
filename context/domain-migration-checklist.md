# Domain Migration Checklist

## When: Switching from staging (.net) to production (.mu)

Current staging: `dragonelectronics.net` / `be.dragonelectronics.net`
Production target: `dragonelectronics.mu` / `be.dragonelectronics.mu`

---

## Code Changes (hardcoded defaults)

| File | Lines | What to update |
|---|---|---|
| `woonuxt_base/nuxt.config.ts` | 81-82 | `image.domains` — add/replace with `.mu` domains |
| `woonuxt_base/nuxt.config.ts` | 185, 203 | `CONTACT_EMAIL` fallbacks (`support@dragonelectronics.net`) |
| `woonuxt_base/nuxt.config.ts` | 202 | `WORDPRESS_URL` default (`https://be.dragonelectronics.net`) |
| `woonuxt_base/Dockerfile` | 5-6 | `GQL_HOST` and `APP_HOST` default ARG values |
| `woonuxt_base/server/api/contact.post.ts` | 47 | Fallback email address |
| `woonuxt_base/server/api/service-request.post.ts` | 138 | Fallback email address |
| `woonuxt_base/server/middleware/wordpress-images.ts` | 19, 29 | Hardcoded `be.dragonelectronics.net` |
| `nginx.conf` | 21, 29, 32-33 | `server_name` and SSL certificate paths |
| `ecosystem.config.js` | 11 | `APP_HOST` value |
| `.github/workflows/deploy.yml` | 100-102 | Health check curl URLs |

## Environment Variables (Dokploy + server)

These override the hardcoded defaults at runtime — update in Dokploy dashboard and/or server `.env`:

- `GQL_HOST` → `https://be.dragonelectronics.mu/graphql`
- `APP_HOST` → `https://dragonelectronics.mu`
- `WORDPRESS_URL` → `https://be.dragonelectronics.mu`
- `CONTACT_EMAIL` → `support@dragonelectronics.mu`
- `SERVICE_EMAIL` → `service@dragonelectronics.mu`
- `MAPBOX_TOKEN` — unchanged

## Infrastructure (not in code)

- [ ] DNS: Point `dragonelectronics.mu` and `be.dragonelectronics.mu` to VPS IP
- [ ] SSL: New Let's Encrypt certificates for `.mu` domains
- [ ] WordPress DB: Update `siteurl` and `home` options (`wp_options` table)
- [ ] WordPress CORS: Update allowed origins to accept `dragonelectronics.mu`
- [ ] Dokploy build args: Update `GQL_HOST` and `APP_HOST` if not using env vars

## Legacy Assets (added 2026-04-28)

Product description images from the old site use hardcoded URLs like `domain.mu/assets/img/{category}/{model}/file.avif`. These are served by a separate Dokploy Compose service ("Legacy Assets" project) — an `nginx:alpine` container that serves static files from the host.

### How it works
- 2.8GB of images live on the VPS at `/var/www/de-legacy-assets/assets/img/...`
- An `nginx:alpine` container mounts `/var/www/de-legacy-assets` as `/usr/share/nginx/html` (read-only)
- Traefik routes `Host + PathPrefix(/assets)` to this container
- ~3MB RAM overhead

### When switching .net → .mu
- [ ] Update the Traefik label `Host()` in the Legacy Assets compose from `dragonelectronics.net` to `dragonelectronics.mu`
- The compose is in Dokploy under the "Legacy Assets" project — edit the `traefik.http.routers.legacy-assets.rule` label
- No file/folder changes needed — only the host rule

### Why Nitro bind mount didn't work
Nuxt/Nitro pre-indexes public assets at build time. Files mounted into `.output/public/` after the build are invisible to Nitro's static file server. That's why a separate nginx container was needed.
