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

### 4. Fix API Credentials
WooCommerce → Settings → Payments → Rogers Capital → Update credentials for staging environment.

## Test
- Frontend calls: `GET /wp-json/wc/v3/rogers-capital/redirect/{order_id}`
- Returns redirect URL or failure
- User redirects to Noula immediately
