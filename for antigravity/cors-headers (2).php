<?php
/*
Plugin Name: WooNuxt CORS Headers
Description: Add CORS headers for WooNuxt development
Version: 1.7
*/

// CRITICAL: Remove any wildcard CORS headers set by other plugins
// This runs VERY early to catch headers before they're sent
add_action('plugins_loaded', function() {
    remove_wildcard_cors_headers();
}, 1);

add_action('init', function() {
    remove_wildcard_cors_headers();
}, 1);

add_action('send_headers', function() {
    remove_wildcard_cors_headers();
    set_proper_cors_headers();
}, 1);

// For GraphQL specifically
add_action('graphql_init', function() {
    remove_wildcard_cors_headers();
}, 1);

add_action('graphql_before_resolve_field', function() {
    remove_wildcard_cors_headers();
    set_proper_cors_headers();
}, 1);

// Remove any wildcard CORS headers
function remove_wildcard_cors_headers() {
    if (!headers_sent()) {
        header_remove('Access-Control-Allow-Origin');
        header_remove('Access-Control-Allow-Methods');
        header_remove('Access-Control-Allow-Headers');
        header_remove('Access-Control-Allow-Credentials');
        header_remove('Access-Control-Max-Age');
    }
}

// Set proper CORS headers with specific origin
function set_proper_cors_headers() {
    if (headers_sent()) {
        return;
    }
    
    $origin = $_SERVER['HTTP_ORIGIN'] ?? '';
    $allowed_origins = [
        'http://localhost:3000',
        'http://localhost:3001',
        'http://localhost:3002',
        'http://localhost:3003',
        'http://localhost:3004',
        'http://localhost:3005',
        'https://staging.dragonelectronics.net',
        'https://dragonelectronics.net',
        'https://be.dragonelectronics.net',
        'https://www.dragonelectronics.net'
    ];
    
    // NEVER use wildcard when credentials are required
    if ($origin && in_array($origin, $allowed_origins)) {
        header("Access-Control-Allow-Origin: $origin");
    } else {
        // Default to localhost:3000 for development
        header("Access-Control-Allow-Origin: http://localhost:3000");
    }
    
    header("Access-Control-Allow-Credentials: true");
    header("Access-Control-Allow-Methods: GET, POST, OPTIONS");
    header("Access-Control-Allow-Headers: Content-Type, Authorization, woocommerce-session, X-Requested-With");
    header("Access-Control-Max-Age: 86400");
}

// Handle preflight OPTIONS requests - must run very early
add_action('rest_api_init', function() {
    handle_cors_preflight();
}, 1);

add_action('init', function() {
    handle_cors_preflight();
}, 1);

// Handle GraphQL endpoint specifically
add_action('parse_request', function($wp) {
    if (isset($_SERVER['REQUEST_URI']) && strpos($_SERVER['REQUEST_URI'], '/graphql') !== false) {
        handle_cors_preflight();
    }
}, 1);

function handle_cors_preflight() {
    if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
        // Prevent any output
        if (ob_get_level()) {
            ob_end_clean();
        }
        
        // Remove any existing headers first
        remove_wildcard_cors_headers();
        
        $origin = $_SERVER['HTTP_ORIGIN'] ?? '';
        $allowed_origins = [
            'http://localhost:3000',
            'http://localhost:3001',
            'http://localhost:3002',
            'http://localhost:3003',
            'http://localhost:3004',
            'http://localhost:3005',
            'https://staging.dragonelectronics.net',
            'https://dragonelectronics.net',
            'https://be.dragonelectronics.net',
            'https://www.dragonelectronics.net',
        ];
        
        // Set headers - NEVER use wildcard
        if ($origin && in_array($origin, $allowed_origins)) {
            header("Access-Control-Allow-Origin: $origin");
        } else {
            header("Access-Control-Allow-Origin: http://localhost:3000");
        }
        header("Access-Control-Allow-Credentials: true");
        header("Access-Control-Allow-Methods: GET, POST, OPTIONS");
        header("Access-Control-Allow-Headers: Content-Type, Authorization, woocommerce-session, X-Requested-With");
        header("Access-Control-Max-Age: 86400");
        header("Content-Length: 0");
        header("Content-Type: text/plain");
        
        // Send 200 and exit cleanly
        status_header(200);
        exit(0);
    }
}

// Final safety net - override any headers set by other plugins
add_filter('wp_headers', function($headers) {
    // Remove wildcard if it exists
    if (isset($headers['Access-Control-Allow-Origin']) && $headers['Access-Control-Allow-Origin'] === '*') {
        $origin = $_SERVER['HTTP_ORIGIN'] ?? '';
        $allowed_origins = [
            'http://localhost:3000',
            'http://localhost:3001',
            'http://localhost:3002',
            'http://localhost:3003',
            'http://localhost:3004',
            'http://localhost:3005',
            'https://staging.dragonelectronics.net',
            'https://dragonelectronics.net',
            'https://be.dragonelectronics.net',
            'https://www.dragonelectronics.net'
        ];
        
        if ($origin && in_array($origin, $allowed_origins)) {
            $headers['Access-Control-Allow-Origin'] = $origin;
        } else {
            $headers['Access-Control-Allow-Origin'] = 'http://localhost:3000';
        }
    }
    
    // Ensure credentials is always true
    $headers['Access-Control-Allow-Credentials'] = 'true';
    
    return $headers;
}, 9999); // Very high priority to run last
