# WordPress Backend Implementation

## Fix Rogers Capital Plugin

### 1. Fix Phone Number Reading
In `process_payment()` function:
```php
$phone = $order->get_meta('rcf_phone'); // NOT $_POST['rcf_phone']
```

### 2. Add Redirect Endpoint
Add to Rogers Capital plugin:

```php
// Add REST API endpoint
add_action('rest_api_init', function() {
    register_rest_route('wc/v3', '/rogers-capital/redirect/(?P<order_id>\d+)', array(
        'methods' => 'GET',
        'callback' => 'rcf_get_redirect_url',
        'permission_callback' => '__return_true'
    ));
});

function rcf_get_redirect_url($request) {
    $order_id = $request['order_id'];
    $order = wc_get_order($order_id);
    
    if (!$order || $order->get_payment_method() !== 'rogers_capital') {
        return new WP_Error('invalid_order', 'Invalid order', array('status' => 404));
    }
    
    $redirect_url = $order->get_meta('rcf_redirect_url');
    
    if ($redirect_url) {
        return array(
            'success' => true,
            'redirect_url' => $redirect_url,
            'order_id' => $order->get_meta('rcf_order_id')
        );
    }
    
    return array('success' => false);
}
```

### 3. Store Redirect URL
In Rogers Capital API response handler:
```php
// After successful API call to Rogers Capital
$order->update_meta_data('rcf_redirect_url', $api_response['redirect_url']);
$order->update_meta_data('rcf_order_id', $api_response['order_id']);
$order->save();
```

### 4. Update RCF External API Endpoint
Rogers Capital has updated their external API endpoint. Ensure the WP plugin calls:
```
POST https://helios-external-api.rcapfinance.mu/ecom/process
```
Update the hardcoded URL in the Rogers Capital WooCommerce plugin's `process_payment()` function wherever it makes the outbound API call to Rogers Capital.

### 5. Fix API Credentials
WooCommerce → Settings → Payments → Rogers Capital → Update credentials for staging environment.

## Test
- Frontend calls: `GET /wp-json/wc/v3/rogers-capital/redirect/{order_id}`
- Returns redirect URL or failure
- User redirects to Noula immediately

## Fix OAuth Session Collision (Admin Logout Issue)

### Problem
**Multiple symptoms indicating cookie domain collision:**
1. When a user logs in via Google OAuth on the frontend (`staging.dragonelectronics.net`), the WordPress admin on the backend (`be.dragonelectronics.net`) gets logged out
2. When you login to WordPress backend, refreshing the frontend shows you as logged in on the frontend
3. When you logout on the frontend, it also logs you out of the backend

**Root Cause**: Cookies are being set with a shared domain scope (`.dragonelectronics.net`) that makes them accessible across ALL subdomains. This causes:
- Backend WordPress cookies being readable by frontend
- Frontend logout clearing backend cookies (and vice versa)
- Session state bleeding between frontend and backend domains

### Solution: Configure Cookie Domain and Path

Add the following to your `wp-config.php` file on the backend server (`be.dragonelectronics.net`):

```php
// Restrict WordPress cookies to backend domain only
define('COOKIE_DOMAIN', 'be.dragonelectronics.net');
define('COOKIE_PATH', '/');
define('SITECOOKIEPATH', '/');
define('ADMIN_COOKIE_PATH', '/wp-admin');
define('PLUGINS_COOKIE_PATH', '/wp-content/plugins');
define('COOKIEPATH', '/');
```

### Alternative: Use Subdomain-Specific Cookie Prefix

If the above doesn't work, add a cookie prefix to isolate sessions:

```php
// Add unique cookie prefix for backend domain
define('COOKIEHASH', md5('be.dragonelectronics.net'));
```

### ⚠️ PRIMARY FIX: Configure Headless Login Plugin Cookie Domain

**This is the most likely cause of the session collision issue.**

1. **Navigate to**: WordPress Admin → Headless Login → Cookies tab
2. **Find the "COOKIE DOMAIN" field** (currently empty in your screenshot)
3. **Set the value to**: `be.dragonelectronics.net`
   - **DO NOT** use `.dragonelectronics.net` (with leading dot) - this makes cookies available to all subdomains
   - **DO** use `be.dragonelectronics.net` (without leading dot) - this restricts cookies to backend domain only
4. **Also verify**:
   - **SAMESITE COOKIE MODE**: "Lax" is acceptable, but "Strict" provides better isolation
   - **Add Access-Control-Allow-Credentials**: Should remain enabled for CORS
   - **Enable Logout Mutation**: Can remain enabled
5. **Click "Save"** to apply changes

**Why this fixes it**: When the COOKIE DOMAIN field is empty, the plugin likely defaults to a broad domain scope (possibly `.dragonelectronics.net`), which allows cookies to be shared across all subdomains. Setting it explicitly to `be.dragonelectronics.net` isolates the cookies to the backend domain only.

### Additional Plugin Settings Check

If the Headless Login plugin has other cookie-related settings:

1. **Navigate to**: WordPress Admin → Settings → WPGraphQL Social Login (if different from Headless Login)
2. **Look for settings related to**:
   - Cookie Domain
   - Session Cookie Path
   - Authentication Cookie Scope
3. **Ensure**:
   - Cookie domain is set to `be.dragonelectronics.net` (not `.dragonelectronics.net`)
   - Cookie path is restricted to `/` or `/graphql` only
   - "Set Authentication Cookie" option should remain **disabled** (as you mentioned)

### Verify Cookie Settings

After making changes, check the browser cookies on `be.dragonelectronics.net`:

1. Open browser DevTools → Application → Cookies
2. After a frontend OAuth login, check if any new cookies are created with:
   - Domain: `.dragonelectronics.net` (WRONG - too broad)
   - Domain: `be.dragonelectronics.net` (CORRECT - specific)
3. Look for cookies named:
   - `wordpress_logged_in_*`
   - `wordpress_*`
   - `wp_*`
   - Any WPGraphQL Social Login specific cookies

### Debug Steps

1. **Check WordPress Debug Log**: `/wp-content/debug.log` on backend
   - Look for errors related to sessions, cookies, or database conflicts
   - Search for timestamps matching the OAuth login time

2. **Test Cookie Isolation**:
   - Log in as admin on `be.dragonelectronics.net`
   - Open a new incognito window
   - Log in via Google OAuth on `staging.dragonelectronics.net`
   - Check if admin session is still active in the first window

3. **Plugin-Specific Fix**:
   If using a WPGraphQL Social Login plugin, check its source code for:
   ```php
   // Look for cookie setting functions like:
   setcookie($name, $value, $expire, $path, $domain, $secure, $httponly);
   // Ensure $domain is 'be.dragonelectronics.net' not '.dragonelectronics.net'
   ```

### Additional WordPress Configuration

If the issue persists, also check:

```php
// In wp-config.php
// Ensure admin cookies are separate from user cookies
define('FORCE_SSL_ADMIN', true);
define('COOKIE_DOMAIN', 'be.dragonelectronics.net');
define('COOKIEPATH', '/');
define('SITECOOKIEPATH', '/');
define('ADMIN_COOKIE_PATH', '/wp-admin');
define('PLUGINS_COOKIE_PATH', '/wp-content/plugins');
```

### Frontend Fix Applied
The frontend `clearAllCookies()` function has been fixed to:
- Only clear cookies for the current domain (e.g., `staging.dragonelectronics.net`)
- **NOT** clear cookies with root domain (e.g., `.dragonelectronics.net`) which would affect all subdomains
- Prevent frontend logout from affecting backend sessions

### Notes
- The leading dot (`.dragonelectronics.net`) makes cookies available to all subdomains
- Without the dot (`be.dragonelectronics.net`), cookies are restricted to that specific subdomain
- Frontend OAuth sessions should NOT set cookies on the backend domain
- Backend WordPress admin sessions should NOT be accessible to frontend
- Consider using token-based authentication instead of cookies for API requests
- **CRITICAL**: Both backend AND frontend must be configured correctly - backend to restrict cookie domain, frontend to not clear cross-domain cookies
