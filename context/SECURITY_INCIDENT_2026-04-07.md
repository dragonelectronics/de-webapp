# Security Incident Report — April 7, 2026

**Site:** `https://be.dragonelectronics.net` (WordPress/WooCommerce backend)  
**Stack:** Docker + Dokploy + Traefik + WordPress 6.8.3 + MariaDB  
**Severity:** High — Active compromise with webshells, C2 callbacks, SEO spam injection

---

## 1. How It Started

High CPU usage (35%+) and RAM pressure on the server led to checking Docker stats. WordPress logs revealed a brute-force / credential stuffing attack from a single IP:

- **Attacker IP:** `129.150.34.215` (Oracle Cloud Infrastructure)
- **Method:** Rotating user agents (Firefox/Mac, Safari/Mac, Chrome/Ubuntu) to evade detection
- **Rate:** ~6.5 requests/second (~1,967 req in 5 minutes)
- **Target:** `wp-login.php` — rapid login attempts with credential rotation

The 302 redirects to `/my-account/` in the logs confirmed the attacker **already had valid customer-level credentials** and was probing for admin escalation.

---

## 2. Root Cause — How They Got In

The attacker's entry chain:

1. **WP File Manager plugin** (critical known vulnerability) was installed — allowed arbitrary file upload/write without authentication checks
2. Used File Manager to upload webshells and plant **"Protect Uploads" rogue plugins** (4 instances, self-replicating)
3. Modified `.htaccess` to whitelist their webshell filenames while blocking all other PHP (including security scanners)
4. Established C2 (command & control) callbacks from webshells to `http://122.silvi.ca/` and other external servers
5. Injected SEO spam URLs (`/goods/*.htm`) into the site, which got indexed by crawlers

**Critical misconfiguration that enabled persistence:**  
`/root/wordpress-files/` (the Docker bind mount for `/var/www/html`) had **777 (world-writable) permissions**, allowing the attacker to write files directly to the host filesystem, bypassing container security entirely.

---

## 3. Attack Artifacts Found

### Webshells (all returned HTTP 200 — actively running)

| Location | Pattern |
|---|---|
| `/wp-admin/css/colors/light/light/index.php` | Duplicated folder |
| `/wp-admin/css/colors/light/light/cache.php` | Duplicated folder |
| `/wp-admin/css/colors/ocean/ocean/index.php` | Duplicated folder |
| `/wp-admin/css/colors/ocean/ocean/cache.php` | Duplicated folder |
| `/wp-admin/css/colors/colors/index.php` | Duplicated folder |
| `/wp-admin/css/colors/colors/cache.php` | Duplicated folder |
| `/wp-admin/css/colors/coffee/coffee/index.php` | Duplicated folder |
| `/wp-admin/css/colors/coffee/coffee/cache.php` | Duplicated folder |
| `/wp-content/plugins/woocommerce/assets/client/blocks/product-category/product-category/index.php` | Duplicated folder |
| `/wp-content/plugins/woocommerce/assets/client/blocks/product-category/product-category/cache.php` | Duplicated folder |
| `/wp-content/plugins/wp-graphql-headless-login/vendor/guzzlehttp/guzzle/src/Exception/Exception/cache.php` | Duplicated folder |
| `/wp-content/plugins/wp-graphql-headless-login/vendor/guzzlehttp/guzzle/src/Exception/Exception/cSB.3gp` | Attack toolkit file |
| `/wp-content/themes/test1.php` | Loose PHP in themes root |
| `/wp-content/themes/v3.php` | Loose PHP in themes root |
| `/wp-content/plugins/includes/` | Fake plugin directory |
| `/images/images/images/images/index.php` | Fake directory tree (WP root) |
| `/themes.php` | Fake file in WP root |
| `/txets.php` | Whitelisted webshell in WP root |

### Webshell Naming Convention (from `.htaccess` whitelist)
The attacker pre-whitelisted their webshell filenames in `.htaccess`. Any of these filenames found on the server are malicious:
```
system_log.php, inputs.php, adminfuns.php, chtmlfuns.php, cjfuns.php,
classsmtps.php, classfuns.php, comfunctions.php, comdofuns.php, connects.php,
copypaths.php, delpaths.php, doiconvs.php, epinyins.php, filefuns.php,
gdftps.php, hinfofuns.php, hplfuns.php, memberfuns.php, moddofuns.php,
onclickfuns.php, phpzipincs.php, qfunctions.php, qinfofuns.php, schallfuns.php,
tempfuns.php, userfuns.php, siteheads.php, termps.php, txets.php, thoms.php, postnews.php
```

### Malicious `.htaccess` (planted in WP root)
The attacker replaced `.htaccess` with one that:
- Blocks ALL PHP execution by default
- Whitelists only their specific webshell filenames + legitimate WP files
- Effectively blinds security scanners while keeping their backdoors accessible

---

## 4. Remediation Steps Taken

### Step 1 — Block Attacker IP
UFW doesn't work with Docker (Docker bypasses UFW via iptables). Use the `DOCKER-USER` chain:
```bash
iptables -I DOCKER-USER -s 129.150.34.215 -j DROP
iptables -L DOCKER-USER -n -v  # verify
```

### Step 2 — Delete All Webshells
```bash
# wp-admin/css webshells
docker exec <wp-container> find /var/www/html/wp-admin/css -name "*.php" -delete

# Duplicated-folder pattern scan (attacker signature)
docker exec <wp-container> find /var/www/html -name "index.php" | awk -F/ '{if ($(NF-2) == $(NF-1)) print}'
docker exec <wp-container> find /var/www/html -name "cache.php" | awk -F/ '{if ($(NF-2) == $(NF-1)) print}'

# Scan for known webshell filenames
docker exec <wp-container> find /var/www/html -name "txets.php" -o -name "themes.php" -o -name "test1.php" # etc.

# Fake directories
docker exec <wp-container> rm -rf /var/www/html/images/
docker exec <wp-container> rm -f /var/www/html/txets.php
docker exec <wp-container> rm -f /var/www/html/themes.php
docker exec <wp-container> rm -rf /var/www/html/wp-content/plugins/includes/

# Scan uploads for PHP (should never exist there)
docker exec <wp-container> find /var/www/html/wp-content/uploads -name "*.php" -o -name "*.phtml" -o -name "*.php5"
```

### Step 3 — Replace WordPress Core Files
Since `wp-admin` and `wp-includes` are 100% core files, replace them entirely:
```bash
docker exec <wp-container> bash -c "
cd /tmp &&
curl -O https://wordpress.org/wordpress-6.8.3.tar.gz &&
tar -xzf wordpress-6.8.3.tar.gz &&
rm -rf /var/www/html/wp-admin &&
rm -rf /var/www/html/wp-includes &&
cp -r /tmp/wordpress/wp-admin /var/www/html/ &&
cp -r /tmp/wordpress/wp-includes /var/www/html/ &&
rm -rf /tmp/wordpress /tmp/wordpress-6.8.3.tar.gz &&
echo 'Core replacement complete'
"
# Fix permissions after cp (cp as root breaks ownership)
docker exec <wp-container> bash -c "
chown -R www-data:www-data /var/www/html/wp-admin /var/www/html/wp-includes &&
find /var/www/html/wp-admin -type f -exec chmod 644 {} \; &&
find /var/www/html/wp-admin -type d -exec chmod 755 {} \; &&
find /var/www/html/wp-includes -type f -exec chmod 644 {} \; &&
find /var/www/html/wp-includes -type d -exec chmod 755 {} \;
"
```

### Step 4 — Restore Clean `.htaccess`
The attacker's `.htaccess` blocked most of WP admin. Restore the clean version:
```bash
# Use docker exec -i with heredoc (avoids shell escaping issues with ! and %)
docker exec -i <wp-container> sh -c 'cat > /var/www/html/.htaccess' << 'HTACCESS'
# BEGIN WordPress
<IfModule mod_rewrite.c>
RewriteEngine On
RewriteBase /
RewriteRule ^index\.php$ - [L]
RewriteCond %{REQUEST_FILENAME} !-f
RewriteCond %{REQUEST_FILENAME} !-d
RewriteRule . /index.php [L]
</IfModule>
# END WordPress
HTACCESS
```

### Step 5 — Regenerate WordPress Secret Keys/Salts
Invalidates all existing sessions including any the attacker may have:
```bash
curl -s https://api.wordpress.org/secret-key/1.1/salt/ > /tmp/new_salts.txt
docker cp <wp-container>:/var/www/html/wp-config.php /tmp/wp-config.php
# Find salt line numbers
grep -n "AUTH_KEY\|SECURE_AUTH_KEY\|LOGGED_IN_KEY\|NONCE_KEY\|AUTH_SALT\|SECURE_AUTH_SALT\|LOGGED_IN_SALT\|NONCE_SALT" /tmp/wp-config.php
# Delete old lines (e.g. 77-84) and insert new ones
sed -i '77,84d' /tmp/wp-config.php && sed -i '76r /tmp/new_salts.txt' /tmp/wp-config.php
docker cp /tmp/wp-config.php <wp-container>:/var/www/html/wp-config.php
# Fix ownership after docker cp
docker exec <wp-container> chown www-data:www-data /var/www/html/wp-config.php && chmod 644 /var/www/html/wp-config.php
```

### Step 6 — Fix Bind Mount Permissions
The Docker bind mount `/root/wordpress-files → /var/www/html` had 777 permissions — the root persistence vector:
```bash
chmod 755 /root/wordpress-files
find /root/wordpress-files -type d -exec chmod 755 {} \;
find /root/wordpress-files -type f -name "*.php" -exec chmod 644 {} \;
```

### Step 7 — Disable File Modifications via WordPress
Prevents any plugin/theme from writing files even if attacker regains WP access:
```bash
docker cp <wp-container>:/var/www/html/wp-config.php /tmp/wp-config.php
sed -i "s/\/\* That's all, stop editing!/define('DISALLOW_FILE_EDIT', true);\ndefine('DISALLOW_FILE_MODS', true);\n\n\/* That's all, stop editing!/" /tmp/wp-config.php
docker cp /tmp/wp-config.php <wp-container>:/var/www/html/wp-config.php
docker exec <wp-container> chown www-data:www-data /var/www/html/wp-config.php
```

### Step 8 — Make iptables Rules Persistent
Rules are lost on reboot without this:
```bash
apt install iptables-persistent -y && netfilter-persistent save
```

---

## 5. Credential Rotation Checklist

- [x] WordPress admin password changed
- [x] WordPress secret keys/salts regenerated
- [ ] Database password changed (`wp_options` → `DB_PASSWORD`, DB `ALTER USER`, Dokploy env vars)
- [ ] Confirm no unknown admin/editor users in WP Admin → Users

---

## 6. Hardening — What To Do Differently

### Never install these plugins in production
- **WP File Manager** — critical attack vector, allows arbitrary file upload
- Any plugin called "Protect Uploads", "Security Pro", etc. that you didn't explicitly install

### Docker bind mount security
```bash
# Never use 777 on WordPress file directory
# Correct permissions:
chmod 755 /root/wordpress-files
find /root/wordpress-files -type d -exec chmod 755 {} \;
find /root/wordpress-files -type f -exec chmod 644 {} \;
chown -R www-data:www-data /root/wordpress-files
```

### Rate limit wp-login.php via Traefik
Add a rate limit middleware in Dokploy/Traefik to block IPs after N failed login attempts.

### Add to wp-config.php permanently
```php
define('DISALLOW_FILE_EDIT', true);   // removes theme/plugin editor from WP Admin
define('DISALLOW_FILE_MODS', true);   // prevents plugin/theme install via WP Admin
```

### Regular scans to run
```bash
# Find PHP files in uploads (always malicious)
docker exec <wp-container> find /var/www/html/wp-content/uploads -name "*.php"

# Find duplicated-folder webshell pattern
docker exec <wp-container> find /var/www/html -name "index.php" | awk -F/ '{if ($(NF-2) == $(NF-1)) print}'

# Find PHP files in WP root (outside core dirs)
docker exec <wp-container> find /var/www/html -maxdepth 1 -name "*.php" | grep -v -E "(index|wp-blog-header|wp-comments-post|wp-config|wp-cron|wp-links-opml|wp-load|wp-login|wp-mail|wp-settings|wp-signup|wp-trackback|xmlrpc)\.php"

# Scan for obfuscation patterns
docker exec <wp-container> grep -rl "eval\|base64_decode\|str_rot13\|gzinflate" /var/www/html/wp-content/themes/ 2>/dev/null
```

### Block at DOCKER-USER (not UFW) for Docker hosts
```bash
# UFW does NOT work with Docker — use this instead:
iptables -I DOCKER-USER -s <ATTACKER_IP> -j DROP
# Make persistent:
netfilter-persistent save
```

---

## 7. Key Lessons

1. **UFW doesn't protect Docker containers** — Docker writes directly to iptables and bypasses UFW. Always use the `DOCKER-USER` chain.
2. **WP File Manager is a critical vulnerability** — never install it on a production site. Use SFTP or `docker cp` instead.
3. **777 on a Docker bind mount = game over** — any process on the host can write into the container's filesystem.
4. **Webshells hide in plausible locations** — `/wp-admin/css/colors/`, `/wp-content/plugins/woocommerce/assets/` — anywhere files don't get scrutinized.
5. **The `.htaccess` was weaponized** — blocking all PHP except their own webshells, making the site appear broken while their backdoors stayed accessible.
6. **`docker cp` sets root ownership** — always `chown www-data` after copying files into a WP container or PHP will throw permission denied errors.
7. **Salts in Docker WordPress use `getenv_docker()`** — if env vars are set in Dokploy, changing wp-config.php alone won't invalidate sessions.
