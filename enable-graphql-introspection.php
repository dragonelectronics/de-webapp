npm<?php
// Script to enable GraphQL introspection for WPGraphQL
// Run this script once to enable introspection

// WordPress configuration
define('DB_NAME', 'wordpress');
define('DB_USER', 'wordpress');
define('DB_PASSWORD', 'wordpress');
define('DB_HOST', 'localhost:3306');
define('DB_CHARSET', 'utf8');
define('DB_COLLATE', '');

// Connect to WordPress database
$mysqli = new mysqli('localhost', 'wordpress', 'wordpress', 'wordpress', 3306);

if ($mysqli->connect_error) {
    die('Connection failed: ' . $mysqli->connect_error);
}

echo "Connected to WordPress database successfully.\n";

// Enable GraphQL introspection settings
$introspection_settings = [
    'graphql_setting_introspection_enabled' => '1',
    'graphql_setting_introspection_enabled_for_public_requests' => '1',
    'graphql_setting_restrict_endpoint_to_logged_in_users' => '0',
];

foreach ($introspection_settings as $option_name => $option_value) {
    // Check if option exists
    $check_query = "SELECT option_value FROM wp_options WHERE option_name = ?";
    $stmt = $mysqli->prepare($check_query);
    $stmt->bind_param("s", $option_name);
    $stmt->execute();
    $result = $stmt->get_result();
    
    if ($result->num_rows > 0) {
        // Update existing option
        $update_query = "UPDATE wp_options SET option_value = ? WHERE option_name = ?";
        $stmt = $mysqli->prepare($update_query);
        $stmt->bind_param("ss", $option_value, $option_name);
        $stmt->execute();
        echo "Updated $option_name to $option_value\n";
    } else {
        // Insert new option
        $insert_query = "INSERT INTO wp_options (option_name, option_value, autoload) VALUES (?, ?, 'yes')";
        $stmt = $mysqli->prepare($insert_query);
        $stmt->bind_param("ss", $option_name, $option_value);
        $stmt->execute();
        echo "Created $option_name with value $option_value\n";
    }
}

// Also clear any object cache that might be preventing the settings from taking effect
$cache_clear_query = "DELETE FROM wp_options WHERE option_name LIKE '_transient_%'";
$mysqli->query($cache_clear_query);
echo "Cleared transients/cache.\n";

$mysqli->close();
echo "\nGraphQL introspection has been enabled!\n";
echo "You may need to restart your WordPress container for changes to take effect.\n";
?> 