<?php
// WordPress CORS and GraphQL Configuration

// Override any existing CORS headers and set our own
add_action('init', function() {
    // Remove any existing CORS headers first
    if (!headers_sent()) {
        header_remove('Access-Control-Allow-Origin');
        header_remove('Access-Control-Allow-Methods');
        header_remove('Access-Control-Allow-Headers');
        header_remove('Access-Control-Allow-Credentials');
        
        // Set our specific CORS headers for multiple ports
        $origin = $_SERVER['HTTP_ORIGIN'] ?? '';
        $allowed_origins = [
            'http://localhost:3000',
            'http://localhost:3001',
            'http://127.0.0.1:3000',
            'http://127.0.0.1:3001'
        ];
        
        if (in_array($origin, $allowed_origins)) {
            header("Access-Control-Allow-Origin: " . $origin);
        } else {
            header("Access-Control-Allow-Origin: http://localhost:3001");
        }
        header("Access-Control-Allow-Methods: GET, POST, OPTIONS, PUT, DELETE");
        header("Access-Control-Allow-Headers: Content-Type, Authorization, X-Requested-With");
        header("Access-Control-Allow-Credentials: true");
        
        // Handle preflight requests
        if ($_SERVER['REQUEST_METHOD'] == 'OPTIONS') {
            status_header(200);
            exit();
        }
    }
}, 1); // High priority to run early

// Aggressive CORS header override - run very late to override everything else
add_action('send_headers', function() {
    if (!headers_sent()) {
        header_remove('Access-Control-Allow-Origin');
        
        $origin = $_SERVER['HTTP_ORIGIN'] ?? '';
        $allowed_origins = [
            'http://localhost:3000',
            'http://localhost:3001',
            'http://127.0.0.1:3000',
            'http://127.0.0.1:3001'
        ];
        
        if (in_array($origin, $allowed_origins)) {
            header("Access-Control-Allow-Origin: " . $origin);
        } else {
            header("Access-Control-Allow-Origin: http://localhost:3001");
        }
        header("Access-Control-Allow-Credentials: true");
    }
}, 999);

// Enable GraphQL
add_filter('graphql_enable_private_queries', '__return_true');
add_filter('graphql_enable_private_mutations', '__return_true');

// Allow unauthenticated access to GraphQL
add_filter('graphql_authentication_errors', function($errors) {
    return null;
});

// Enable GraphQL introspection for development - multiple approaches
add_filter('graphql_disable_introspection', '__return_false');
add_filter('graphql_setting_introspection_enabled_for_public_requests', '__return_true');
add_filter('graphql_setting_introspection_enabled', '__return_true');

// Force enable introspection with higher priority
add_action('graphql_init', function() {
    // Override introspection settings
    add_filter('graphql_setting_introspection_enabled_for_public_requests', '__return_true', 999);
    add_filter('graphql_disable_introspection', '__return_false', 999);
}, 1);

// Disable query complexity validation for development
add_filter('graphql_query_complexity_max_depth', function() { return 0; });

// Override WPGraphQL settings directly
add_action('init', function() {
    if (class_exists('WPGraphQL\WPGraphQL')) {
        add_filter('graphql_setting_introspection_enabled', '__return_true', 999);
        add_filter('graphql_setting_introspection_enabled_for_public_requests', '__return_true', 999);
    }
}, 999);

// Add CORS headers specifically for GraphQL with higher priority
add_action('graphql_before_resolve_field', function() {
    if (!headers_sent()) {
        header_remove('Access-Control-Allow-Origin');
        $origin = $_SERVER['HTTP_ORIGIN'] ?? '';
        $allowed_origins = [
            'http://localhost:3000',
            'http://localhost:3001',
            'http://127.0.0.1:3000',
            'http://127.0.0.1:3001'
        ];
        
        if (in_array($origin, $allowed_origins)) {
            header("Access-Control-Allow-Origin: " . $origin);
        } else {
            header("Access-Control-Allow-Origin: http://localhost:3001");
        }
        header("Access-Control-Allow-Credentials: true");
        header("Access-Control-Allow-Methods: POST, GET, OPTIONS");
        header("Access-Control-Allow-Headers: Content-Type, Authorization, X-Requested-With");
    }
}, 1);

// Handle GraphQL preflight requests with higher priority
add_action('parse_request', function($wp) {
    if (isset($_SERVER['REQUEST_URI']) && strpos($_SERVER['REQUEST_URI'], '/graphql') !== false) {
        if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
            if (!headers_sent()) {
                header_remove('Access-Control-Allow-Origin');
                $origin = $_SERVER['HTTP_ORIGIN'] ?? '';
                $allowed_origins = [
                    'http://localhost:3000',
                    'http://localhost:3001',
                    'http://127.0.0.1:3000',
                    'http://127.0.0.1:3001'
                ];
                
                if (in_array($origin, $allowed_origins)) {
                    header("Access-Control-Allow-Origin: " . $origin);
                } else {
                    header("Access-Control-Allow-Origin: http://localhost:3001");
                }
                header("Access-Control-Allow-Credentials: true");
                header("Access-Control-Allow-Methods: POST, GET, OPTIONS");
                header("Access-Control-Allow-Headers: Content-Type, Authorization, X-Requested-With");
            }
            status_header(200);
            exit();
        }
    }
}, 1);

// Additional filter to prevent wildcard CORS headers
add_filter('wp_headers', function($headers) {
    $origin = $_SERVER['HTTP_ORIGIN'] ?? '';
    $allowed_origins = [
        'http://localhost:3000',
        'http://localhost:3001',
        'http://127.0.0.1:3000',
        'http://127.0.0.1:3001'
    ];
    
    // Remove any wildcard origins and set specific origin
    if (isset($headers['Access-Control-Allow-Origin'])) {
        if ($headers['Access-Control-Allow-Origin'] === '*' || !in_array($headers['Access-Control-Allow-Origin'], $allowed_origins)) {
            if (in_array($origin, $allowed_origins)) {
                $headers['Access-Control-Allow-Origin'] = $origin;
            } else {
                $headers['Access-Control-Allow-Origin'] = 'http://localhost:3001';
            }
        }
    }
    
    return $headers;
}, 999); 