# Dragon Electronics WordPress / WooCommerce backend handover

Short ops map for the headless store. Storefront is Nuxt on `dragonelectronics.mu`. WP is the catalog, checkout, payments, auth, and a few REST endpoints.

Secrets are not written here. Look them up in Dokploy env / WP admin / password manager.

---

## 1. Where WP lives

| Role | URL / host |
|------|------------|
| Live WP (admin + GraphQL + REST) | https://be.dragonelectronics.mu |
| WP admin | https://be.dragonelectronics.mu/wp-admin |
| GraphQL | https://be.dragonelectronics.mu/graphql |
| Adminer (DB UI) | https://ad.dragonelectronics.mu |
| Staging WP (off unless testing) | https://be.dragonelectronics.net |
| Dokploy / VPS hostname | `dragonelectronics.net` (SSH: `root@dragonelectronics.net`) |
| Storefront | https://www.dragonelectronics.mu (also `dragonelectronics.mu`) |
| Mail / cPanel (not on this VPS) | https://dragonelectronicsmu.icyevolution.net:2083/ |

### Live Docker / Dokploy

- Dokploy compose project: `debackend-belive-rsqgyt`
- Compose file on VPS: `/etc/dokploy/compose/debackend-belive-rsqgyt/code/docker-compose.yml`
- Containers:
  - `de-migrate-wp` — `wordpress:7.1.3-php8.3-apache`
  - `de-migrate-db` — `mariadb:10.11` (DB name `wordpress_migrate`)
  - `de-migrate-adminer` — Adminer
- Traefik host rule: `be.dragonelectronics.mu`
- WP files: Docker volume  
  `/var/lib/docker/volumes/debackend-belive-rsqgyt_wp_data_unique_migration/_data`  
  (= `/var/www/html` inside the container)
- Extra bind: `/opt/de-wordpress/mpm_prefork.conf` → Apache mpm_prefork (read-only)
- Network: `dokploy-network` (shared with Nuxt FE container, e.g. `dewebapp-fe-*`)

### Staging Docker / Dokploy

- Dokploy compose project: `debackend-wp-15perm`
- Bind mount: `/root/wordpress-files` → `/var/www/html`
- Host: `be.dragonelectronics.net`
- Redis service is defined in staging compose; **live WP does not use Redis object cache today** (plugin present on disk, not active; no `object-cache.php` drop-in).
- **Normally off.** Start the stack in Dokploy only when testing, then stop it again.

### How to open admin / SSH

1. SSH: `ssh root@dragonelectronics.net` (Windows OpenSSH keys under `C:\Users\<you>\.ssh\`).
2. Browser: https://be.dragonelectronics.mu/wp-admin
3. DB UI: https://ad.dragonelectronics.mu (credentials in Dokploy / password manager).

### Deploys / updates

| Target | How |
|--------|-----|
| Live plugin/theme file | SCP into the volume path above, then `chown -R www-data:www-data` on the folder. Full plugin: tar → SCP → extract → chown. |
| Staging | SCP into `/root/wordpress-files/...` (bind mount; no chown usually needed). |
| WP core / image | Change `wordpress:` image tag in Dokploy compose and redeploy. Live was `wordpress:7.1.3-php8.3-apache`. |
| Plugin settings / orders / catalog | Edit in WP admin (or DB). Not in git alone. |

Dev repo for backend code: this `de-backend` repo. **Live can be ahead of git** (e.g. `de-newsletter` is on live, not always in local checkout). Prefer live volume as source of truth when unsure.

---

## 2. Critical plugins

### Active on live (from `active_plugins`)

| Plugin | Role |
|--------|------|
| WooCommerce | Catalog, cart, checkout, payments |
| WPGraphQL | `/graphql` |
| WPGraphQL for WooCommerce | Woo schema / session header |
| WPGraphQL Headless Login (`wp-graphql-headless-login-1`) | Password + Google + Facebook login, CORS allowlist, auth cookies / JWT |
| WPGraphQL Smart Cache | Persisted queries / cache settings (global cache toggle currently **off**) |
| WooNuxt Settings | FE URL, products per page, brand attrs |
| WooNuxt Cache Invalidation | POSTs to Nuxt `/api/cache/invalidate` |
| WooNuxt Brands GraphQL Fix | Exposes `product_brand` to GraphQL |
| Rogers Capital + offline gateways (`wc-rcf`) | `rogers_capital`, `blink_emtel`, `myt_money`, `mcb_internet_banking` |
| Dragon Electronics Newsletter (`de-newsletter`) | Subscribe / unsubscribe REST |
| Dragon Form Handler | Service/career forms → Drive + email |
| DE Custom Accessories & Fees | Accessories / install fees (admin + GraphQL) |
| DE Communication Tags | Product badges → GraphQL |
| DE Custom Order Numbers | `DE-YYMMDDXXXXCH` (+ RCF order ids) |
| Dragon Electronics Core | Purchase-order email; admin order checkbox fix |
| Dragon Audit Log | Admin audit trail |
| WP Mail SMTP | SMTP via cPanel host |
| All-in-One WP Migration Unlimited | Migration / backups UI |

### Present on disk but not active (live)

- `redis-cache` (no object-cache drop-in)
- `cors-headers.php` (orphan file; **not** in `active_plugins`. Real CORS is Headless Login settings. File’s allowlist is outdated /.net-only.)
- `wp-file-manager` may exist in **dev repo** only. Live active list does **not** include it. Uploads still has a `wp-file-manager-pro` folder under `uploads/` (leftover). Keep File Manager off production.

### MU-plugins (always on)

| File | Role |
|------|------|
| `dragon-sale-price-guard.php` | Hides inactive GraphQL `salePrice` when product is not on sale |
| `dragon-wc-analytics-fix.php` | WooCommerce Analytics sprintf crash workaround |

### Theme

- Active child: `twentytwentyfive-child`
- Live `functions.php` is thin: admin menu cleanup, legacy `$2y$` bcrypt password check, scheduled sales cron ensure.
- Most business logic lives in plugins, not the theme.

---

## 3. Custom code the storefront depends on

### Search / `product_model`

- Product search is **frontend-only** (small client-side package; instant results). No WP `posts_search` filter required.
- Meta key `product_model` (and `_product_model`) still exists on many products from the old ACF-style migration. ACF plugin is **not** installed on live. Keep the meta if the FE index uses it; otherwise harmless leftover.

### Rogers Capital REST

- `GET /wp-json/wc/v3/rogers-capital/redirect/{orderId}` → `{ redirect_url, order_id }`
- Also: `POST /wp-json/wc/v3/rogers-capital/process` (create RCF payment from headless)
- Callback: `/wc-api/rogers_capital?order_id={id}`
- API: `https://helios-external-api.rcapfinance.mu/ecom/process` (Helios / RCF; often referred to historically as Noula OTP flow)
- Credentials: Woo → Settings → Payments → Rogers Capital Finance (`api_username` default `DE_Online`, password in WP options). Live `testmode` = **no**.

### Newsletter

- `POST /wp-json/dragon-electronics/v1/newsletter` — subscribe (`email`, `consent`, optional `source`)
- `POST /wp-json/dragon-electronics/v1/newsletter/unsubscribe` — `{ token }` (per-subscriber unsub token, not the app token)
- Optional app auth: if `DE_NEWSLETTER_APP_TOKEN` (wp-config) or option `de_newsletter_app_token` is set, subscribe requires header `X-App-Token` matching it. If unset, subscribe is public (consent still required). Currently **unset** on live.

### Cache invalidation

- Plugin: `woonuxt-cache-invalidation`
- Constants in live `wp-config.php`:
  - `WOONUXT_APP_URL` = internal Docker FE URL `http://dewebapp-fe-<id>:3000` (not the public hostname)
  - `WOONUXT_CACHE_SECRET` = shared with Nuxt `CACHE_SECRET`
- POSTs JSON `{ secret, type, slug?, id? }` to `{WOONUXT_APP_URL}/api/cache/invalidate` via WP-Cron event
- Fires on product / category / brand updates

### CORS / cookies (live)

Configured in **WPGraphQL Headless Login**, not the orphan `cors-headers.php`:

- Access control: block unauthorized domains **on**; site URL in origin **on**
- Extra allowed origins include:
  - `https://www.dragonelectronics.mu`
  - `https://dragonelectronics.mu`
  - `http://dragonelectronics.mu`
  - `https://be.dragonelectronics.mu`
  - `https://dragonelectronics.net` / `www` / `staging`
  - `http://localhost:3000`
  - `https://fe.nazeemkhodabux.com`
- Cookies: `Access-Control-Allow-Credentials` **on**; SameSite **Lax**; cookie domain **`.dragonelectronics.mu`**
- Also set via Docker env `WORDPRESS_CONFIG_EXTRA`: `COOKIE_DOMAIN` = `.dragonelectronics.mu`, `WP_HOME` / `WP_SITEURL` = `https://be.dragonelectronics.mu`

If login/CORS breaks after a domain change, update Headless Login → Access Control **and** cookie domain together.

### Other REST / GraphQL extensions FE uses

| Endpoint / feature | Plugin |
|--------------------|--------|
| `POST /wp-json/custom/v1/submit-form` | Dragon Form Handler (`X-App-Token`, honeypot field `website`) |
| Accessories / install fees on product + cart | DE Custom Accessories & Fees |
| Communication tags on `Product` | DE Communication Tags |
| Brands as GraphQL | WooNuxt Brands GraphQL Fix |
| Custom order number + RCF id | DE Custom Order Numbers |
| WooNuxt options (`frontEndUrl` = `https://www.dragonelectronics.mu`) | WooNuxt Settings |

---

## 4. Payments (Woo → Settings → Payments)

Enabled gateways on live:

| ID | Title (customer-facing) | Type | Live/test | Keys / config | Webhooks | Who to call |
|----|-------------------------|------|-----------|---------------|----------|-------------|
| `bacs` | Juice by MCB | Offline (Woo BACS, retitled) | n/a | Instructions + QR image in gateway description; merchant Juice **+230 5713-7546**; MCB acct `000120019051` / IBAN `MU86MCBL0912000000019051000MUR` | None | MCB / shop finance |
| `cheque` | SBM Internet Banking | Offline (Woo Cheque, retitled) | n/a | SBM acct `61030100004037` / IBAN `MU84STCB1170030100004037000MUR` / SWIFT `STCBMUMU` | None | SBM / shop finance |
| `mcb_internet_banking` | MCB Internet Banking | Offline custom (`wc-rcf`) | n/a | Same MCB account details in description | None | MCB / shop finance |
| `rogers_capital` | Rogers Capital Finance | API redirect | **Live** (`testmode=no`) | Username/password in Woo gateway settings; API `https://helios-external-api.rcapfinance.mu/ecom/process`; min amount Rs 1000 | Return URL `/wc-api/rogers_capital` | Rogers Capital Finance / Helios support; TODO: named contact |
| `blink_emtel` | Blink by Emtel | Offline custom | **Disabled** | Placeholder copy in settings | None | Emtel (if enabled) |
| `myt_money` | myT money | Offline custom | **Disabled** | Placeholder copy in settings | None | Mauritius Telecom (if enabled) |
| `cod` | Cash on delivery | Offline | **Disabled** | — | — | — |

Notes:

- FE lists methods from Woo; special-cases `rogers_capital` → `/wp-json/wc/v3/rogers-capital/redirect/{orderId}`.
- Stripe / PayPal / WooPayments options exist in DB but are **disabled**.
- Purchase-order email (`dragon-electronics-core`) repeats MCB Juice + MCB/SBM bank details for `bacs` orders. Default Woo “on-hold” customer email is disabled to avoid duplicates.

---

## 5. Products / catalog quirks

| Item | Value / note |
|------|----------------|
| Currency | MUR |
| Country | MU |
| Tax | `woocommerce_calc_taxes` = **no**; prices exclude tax in shop/cart |
| Stock | Managed (`woocommerce_manage_stock` = yes); hold stock **2880** minutes |
| Shipping | `woocommerce_ship_to_countries` = **disabled** (no WC shipping zones in play). FE/ops assume pickup or non-WC delivery. Do not “turn on shipping” without FE coordination. |
| `product_model` | Post meta; used historically; ACF not installed |
| Communication tags | Meta: `_new_arrival`, `_limited_stock`, `_no_stock`, `_sold`, `_shop_pickup`, `_last_on_display`, `_selling_fast`, `_coming_soon`, `_no_stock_until` (+ date). Prefer ≤2 tags. Exposed in GraphQL. |
| Accessories / install docs | Product meta via accessories plugin; breaking admin fields breaks cart GraphQL |
| Brands | Taxonomy `product_brand` must stay GraphQL-visible |
| Sale prices | MU-plugin clears GraphQL sale price when sale window inactive |
| Easy to break FE | Renaming payment method **ids**; changing cookie domain; removing GraphQL plugins; toggling shipping; emptying communication-tag meta; changing FE URL in WooNuxt settings |

---

## 6. Users / auth

- Headless login via **WPGraphQL Headless Login**:
  - Password provider enabled (sets auth cookie)
  - Google enabled
  - Facebook enabled
  - JWT secret stored in plugin settings (not documented here)
- Cookie domain: `.dragonelectronics.mu` (must cover FE + BE hosts)
- Legacy users: child theme still verifies old `$2y$` bcrypt hashes and rehashes to WP format on success

### OAuth redirect URIs (must match provider consoles)

| Provider | Redirect URI configured in WP |
|----------|-------------------------------|
| Google | `https://www.dragonelectronics.mu/oauth/login/GOOGLE` (path ends with uppercase `GOOGLE`) |
| Facebook | `https://www.dragonelectronics.mu/oauth/login/facebook` |

Google client id (public): `927702928750-smvkuhvdg9ej8vt2v0javrpqfoj6na64.apps.googleusercontent.com`  
Facebook app id (public): `823169210177635`  
Client secrets: password manager / WP option `wpgraphql_login_provider_*` only.

If social login fails after a domain change, update **both** Google/Facebook consoles **and** Headless Login provider settings.

---

## 7. Ops

### Email

- Not sent from the app VPS mail stack.
- WP Mail SMTP → SMTP host `dragonelectronicsmu.icyevolution.net`, port **465** SSL
- From: `no-reply@dragonelectronics.mu` (forced)
- SMTP user: `websmtp@dragonelectronics.mu`
- Mailboxes / DNS for mail: cPanel above

### Cron

- `DISABLE_WP_CRON` = **true** in `wp-config.php`
- Host cron `/etc/cron.d/de-wp-cron`: every 5 minutes  
  `docker exec -u www-data de-migrate-wp php /var/www/html/wp-cron.php`
- Also needed for: Action Scheduler, cache invalidation, form-handler async jobs, scheduled sales

### Backups (Cloudflare R2 via Dokploy)

- Backups go to **Cloudflare R2** through Dokploy.
- Bucket / destination credentials live in Dokploy (and password manager). Not in this file.
- Ignore `/root/backups/` on the VPS. All-in-One Migration in WP admin is last resort only.

#### Restore (normal path: Dokploy)

1. Open Dokploy → live backend project (compose / DB that owns the backup job).
2. Open **Backups**.
3. Pick a recent backup → **Restore**.
4. Wait until it finishes. Do not click around mid-restore.
5. Check:
   - https://be.dragonelectronics.mu/wp-admin
   - https://be.dragonelectronics.mu/graphql
   - A product image + a recent order
6. If the storefront still looks old, restart the Nuxt FE container in Dokploy (or hit cache invalidate if you have `CACHE_SECRET`).

Prefer a quiet / maintenance window so customers are not placing orders during restore.

#### Fallback (only if Dokploy restore is broken)

1. Download the dump from Cloudflare R2 (dashboard) onto the VPS.
2. Import SQL into `de-migrate-db` / DB `wordpress_migrate` (SSH `docker exec` or Adminer at https://ad.dragonelectronics.mu).
3. If uploads/files were in the backup, unpack them into the live WP volume, then:
   `chown -R www-data:www-data` on that volume path.
4. Same sanity checks as above. Delete local dump files when done.

### When CPU spikes

1. `docker stats` on `de-migrate-wp` / `de-migrate-db` / FE container
2. Apache mpm_prefork tuning file: `/opt/de-wordpress/mpm_prefork.conf`
3. Check bot hits on `/wp-login.php` and `/xmlrpc.php` (known scanner noise; Dokploy `docker logs` for live WP has hung before; read container JSON log file on disk if needed)
4. Redis is **not** caching WP object cache on live today

### When checkout fails

1. FE → GraphQL / session headers / CORS (Headless Login allowlist)
2. Woo payment method still enabled + same **id** FE expects
3. Rogers: Helios API up; credentials; phone meta; redirect route; order min Rs 1000
4. Stock hold / order status; Action Scheduler / wp-cron running
5. SMTP only matters for confirmation emails, not payment capture for offline methods

### Security notes

- Nov 2026: removed webshells `wp-content/themes/Noname10.php` and `wp-content/themes/wp-trackbackj.php` from live. Copies kept under `/root/quarantine-webshells-YYYYMMDD/` on the VPS for forensics; delete when no longer needed.
- Keep **WP File Manager** deactivated/removed on production.
- Do not leave upload dirs world-writable; form handler uses its own pending upload folder under uploads.
- Compose files on disk contain DB passwords; restrict SSH and Dokploy access.

---

## 8. Access list (no passwords)

| System | Where | Who holds access (fill names) |
|--------|-------|-------------------------------|
| WP admin | https://be.dragonelectronics.mu/wp-admin | TODO |
| VPS / Dokploy | `dragonelectronics.net` / Dokploy UI | TODO |
| Staging WP | https://be.dragonelectronics.net (off unless testing) | TODO |
| Adminer | https://ad.dragonelectronics.mu | TODO |
| Cloudflare R2 (backups) | Cloudflare dashboard → R2 | TODO |
| cPanel mail | https://dragonelectronicsmu.icyevolution.net:2083/ | TODO |
| DNS (.mu / .net) | TODO: registrar / Cloudflare / host | TODO |
| Google Cloud OAuth | Google Cloud Console (client above) | TODO |
| Facebook Login | Meta Developer app (id above) | TODO |
| Rogers Capital / Helios | Merchant portal + API user `DE_Online` | TODO |
| MCB / Juice merchant | Bank + Juice merchant profile | TODO |
| SBM | Bank account above | TODO |
| Google Drive (form uploads) | Service account / OAuth used by Dragon Form Handler | TODO |
| Git (`de-backend` + FE repo) | TODO | TODO |

---

## Quick “is the shop up?” checklist

1. https://be.dragonelectronics.mu/wp-admin loads
2. https://be.dragonelectronics.mu/graphql responds
3. `docker ps` shows `de-migrate-wp` + `de-migrate-db` healthy
4. Host cron `de-wp-cron` still installed
5. FE can list payment gateways; Rogers redirect returns a URL for a test order
6. SMTP test from WP Mail SMTP (order emails)

---

*Generated from live VPS + `de-backend` repo inspection. Anything marked TODO was not verifiable from code/server state alone.*
