<?php
/**
 * Plugin Name: Dragon Electronics Newsletter
 * Description: Stores newsletter signups in a custom table with CSV export. No ESP lock-in.
 * Version: 1.1.0
 * Author: Dragon Electronics
 */

if (!defined('ABSPATH')) {
    exit;
}

define('DE_NEWSLETTER_VERSION', '1.1.0');
define('DE_NEWSLETTER_TABLE', 'de_newsletter_subscribers');

register_activation_hook(__FILE__, 'de_newsletter_activate');

add_action('plugins_loaded', function () {
    $version = get_option('de_newsletter_db_version');
    if ($version !== DE_NEWSLETTER_VERSION) {
        de_newsletter_activate();
    }
});

function de_newsletter_activate(): void
{
    global $wpdb;
    $table = $wpdb->prefix . DE_NEWSLETTER_TABLE;
    $charset = $wpdb->get_charset_collate();

    $sql = "CREATE TABLE {$table} (
        id bigint(20) unsigned NOT NULL AUTO_INCREMENT,
        email varchar(191) NOT NULL,
        source varchar(64) NOT NULL DEFAULT 'website',
        consented_at datetime NOT NULL,
        created_at datetime NOT NULL,
        ip varchar(45) DEFAULT NULL,
        user_agent varchar(255) DEFAULT NULL,
        unsubscribed_at datetime DEFAULT NULL,
        unsub_token varchar(64) DEFAULT NULL,
        PRIMARY KEY  (id),
        UNIQUE KEY email (email),
        UNIQUE KEY unsub_token (unsub_token),
        KEY created_at (created_at)
    ) {$charset};";

    require_once ABSPATH . 'wp-admin/includes/upgrade.php';
    dbDelta($sql);
    update_option('de_newsletter_db_version', DE_NEWSLETTER_VERSION);
}

function de_newsletter_new_token(): string
{
    return bin2hex(random_bytes(16));
}

add_action('rest_api_init', function () {
    register_rest_route('dragon-electronics/v1', '/newsletter', [
        'methods' => 'POST',
        'callback' => 'de_newsletter_subscribe',
        'permission_callback' => 'de_newsletter_permission',
        'args' => [
            'email' => [
                'required' => true,
                'type' => 'string',
                'sanitize_callback' => 'sanitize_email',
            ],
            'source' => [
                'required' => false,
                'type' => 'string',
                'default' => 'website',
                'sanitize_callback' => 'sanitize_text_field',
            ],
            'consent' => [
                'required' => true,
            ],
        ],
    ]);

    register_rest_route('dragon-electronics/v1', '/newsletter/unsubscribe', [
        'methods' => 'POST',
        'callback' => 'de_newsletter_unsubscribe',
        'permission_callback' => '__return_true',
        'args' => [
            'token' => [
                'required' => true,
                'type' => 'string',
                'sanitize_callback' => 'sanitize_text_field',
            ],
        ],
    ]);
});

function de_newsletter_expected_token(): string
{
    if (defined('DE_NEWSLETTER_APP_TOKEN') && DE_NEWSLETTER_APP_TOKEN !== '') {
        return (string) DE_NEWSLETTER_APP_TOKEN;
    }

    return (string) get_option('de_newsletter_app_token', '');
}

function de_newsletter_permission(WP_REST_Request $request): bool|WP_Error
{
    $expected = de_newsletter_expected_token();
    if ($expected === '') {
        return true;
    }

    $provided = (string) $request->get_header('X-App-Token');
    if ($provided === '' || !hash_equals($expected, $provided)) {
        return new WP_Error('forbidden', 'Invalid app token.', ['status' => 403]);
    }

    return true;
}

function de_newsletter_subscribe(WP_REST_Request $request): WP_REST_Response|WP_Error
{
    $email = sanitize_email((string) $request->get_param('email'));
    $source = sanitize_text_field((string) ($request->get_param('source') ?: 'website'));
    $consent = $request->get_param('consent');

    if (!is_email($email)) {
        return new WP_Error('invalid_email', 'A valid email address is required.', ['status' => 400]);
    }

    if (!filter_var($consent, FILTER_VALIDATE_BOOLEAN) && $consent !== 1 && $consent !== '1') {
        return new WP_Error('consent_required', 'Consent is required to subscribe.', ['status' => 400]);
    }

    if (strlen($source) > 64) {
        $source = substr($source, 0, 64);
    }

    global $wpdb;
    $table = $wpdb->prefix . DE_NEWSLETTER_TABLE;
    $now = current_time('mysql');
    $ip = isset($_SERVER['HTTP_X_FORWARDED_FOR'])
        ? sanitize_text_field(explode(',', (string) $_SERVER['HTTP_X_FORWARDED_FOR'])[0])
        : (isset($_SERVER['REMOTE_ADDR']) ? sanitize_text_field((string) $_SERVER['REMOTE_ADDR']) : null);
    $ua = isset($_SERVER['HTTP_USER_AGENT'])
        ? substr(sanitize_text_field((string) $_SERVER['HTTP_USER_AGENT']), 0, 255)
        : null;

    $existing = $wpdb->get_row(
        $wpdb->prepare(
            "SELECT id, unsubscribed_at, unsub_token FROM {$table} WHERE email = %s LIMIT 1",
            $email
        )
    );

    if ($existing) {
        if (!empty($existing->unsubscribed_at)) {
            $token = de_newsletter_new_token();
            $wpdb->update(
                $table,
                [
                    'source' => $source,
                    'consented_at' => $now,
                    'unsubscribed_at' => null,
                    'ip' => $ip,
                    'user_agent' => $ua,
                    'unsub_token' => $token,
                ],
                ['id' => (int) $existing->id],
                ['%s', '%s', '%s', '%s', '%s', '%s'],
                ['%d']
            );

            return new WP_REST_Response([
                'ok' => true,
                'status' => 'resubscribed',
                'message' => 'You are subscribed to the Dragon Electronics newsletter.',
                'unsub_token' => $token,
            ], 200);
        }

        return new WP_REST_Response([
            'ok' => true,
            'status' => 'already_subscribed',
            'message' => 'You are already subscribed.',
        ], 200);
    }

    $token = de_newsletter_new_token();
    $inserted = $wpdb->insert(
        $table,
        [
            'email' => $email,
            'source' => $source,
            'consented_at' => $now,
            'created_at' => $now,
            'ip' => $ip,
            'user_agent' => $ua,
            'unsub_token' => $token,
        ],
        ['%s', '%s', '%s', '%s', '%s', '%s', '%s']
    );

    if ($inserted === false) {
        return new WP_Error('db_error', 'Could not save subscription. Please try again.', ['status' => 500]);
    }

    return new WP_REST_Response([
        'ok' => true,
        'status' => 'subscribed',
        'message' => 'Thanks for subscribing.',
        'unsub_token' => $token,
    ], 201);
}

function de_newsletter_unsubscribe(WP_REST_Request $request): WP_REST_Response|WP_Error
{
    $token = sanitize_text_field((string) $request->get_param('token'));
    if ($token === '' || strlen($token) > 64) {
        return new WP_Error('invalid_token', 'Invalid unsubscribe link.', ['status' => 400]);
    }

    global $wpdb;
    $table = $wpdb->prefix . DE_NEWSLETTER_TABLE;
    $row = $wpdb->get_row(
        $wpdb->prepare(
            "SELECT id, unsubscribed_at FROM {$table} WHERE unsub_token = %s LIMIT 1",
            $token
        )
    );

    if (!$row) {
        return new WP_Error('not_found', 'This unsubscribe link is invalid or has expired.', ['status' => 404]);
    }

    if (!empty($row->unsubscribed_at)) {
        return new WP_REST_Response([
            'ok' => true,
            'status' => 'already_unsubscribed',
            'message' => 'You are already unsubscribed.',
        ], 200);
    }

    $now = current_time('mysql');
    $wpdb->update(
        $table,
        ['unsubscribed_at' => $now],
        ['id' => (int) $row->id],
        ['%s'],
        ['%d']
    );

    return new WP_REST_Response([
        'ok' => true,
        'status' => 'unsubscribed',
        'message' => 'You have been unsubscribed from the Dragon Electronics newsletter.',
    ], 200);
}

add_action('admin_menu', function () {
    add_menu_page(
        'Newsletter',
        'Newsletter',
        'manage_options',
        'de-newsletter',
        'de_newsletter_admin_page',
        'dashicons-email-alt',
        58
    );
});

add_action('admin_init', function () {
    if (!current_user_can('manage_options')) {
        return;
    }

    if (!isset($_GET['page']) || $_GET['page'] !== 'de-newsletter') {
        return;
    }

    // Permanent delete from admin list
    if (isset($_GET['de_newsletter_delete'], $_GET['id'])) {
        $id = (int) $_GET['id'];
        if ($id < 1 || !isset($_GET['_wpnonce']) || !wp_verify_nonce((string) $_GET['_wpnonce'], 'de_newsletter_delete_' . $id)) {
            wp_die('Invalid delete request.');
        }

        global $wpdb;
        $table = $wpdb->prefix . DE_NEWSLETTER_TABLE;
        $wpdb->delete($table, ['id' => $id], ['%d']);

        wp_safe_redirect(admin_url('admin.php?page=de-newsletter&de_newsletter_deleted=1'));
        exit;
    }

    // CSV export
    if (!isset($_GET['de_newsletter_export'])) {
        return;
    }

    if (!isset($_GET['_wpnonce']) || !wp_verify_nonce((string) $_GET['_wpnonce'], 'de_newsletter_export')) {
        wp_die('Invalid export request.');
    }

    global $wpdb;
    $table = $wpdb->prefix . DE_NEWSLETTER_TABLE;
    $rows = $wpdb->get_results(
        "SELECT email, source, consented_at, created_at, unsubscribed_at FROM {$table} ORDER BY created_at DESC",
        ARRAY_A
    );

    nocache_headers();
    header('Content-Type: text/csv; charset=utf-8');
    header('Content-Disposition: attachment; filename=dragon-electronics-newsletter-' . gmdate('Y-m-d') . '.csv');

    $out = fopen('php://output', 'w');
    fputcsv($out, ['email', 'source', 'consented_at', 'created_at', 'unsubscribed_at', 'status']);

    foreach ($rows as $row) {
        $status = empty($row['unsubscribed_at']) ? 'subscribed' : 'unsubscribed';
        fputcsv($out, [
            $row['email'],
            $row['source'],
            $row['consented_at'],
            $row['created_at'],
            $row['unsubscribed_at'] ?? '',
            $status,
        ]);
    }

    fclose($out);
    exit;
});

function de_newsletter_admin_page(): void
{
    if (!current_user_can('manage_options')) {
        return;
    }

    global $wpdb;
    $table = $wpdb->prefix . DE_NEWSLETTER_TABLE;
    $total = (int) $wpdb->get_var("SELECT COUNT(*) FROM {$table} WHERE unsubscribed_at IS NULL");
    $rows = $wpdb->get_results(
        "SELECT id, email, source, consented_at, created_at, unsubscribed_at FROM {$table} ORDER BY created_at DESC LIMIT 100",
        ARRAY_A
    );
    $export_url = wp_nonce_url(
        admin_url('admin.php?page=de-newsletter&de_newsletter_export=1'),
        'de_newsletter_export'
    );
    ?>
    <div class="wrap">
        <h1>Newsletter subscribers</h1>
        <?php if (isset($_GET['de_newsletter_deleted'])) : ?>
            <div class="notice notice-success is-dismissible"><p>Subscriber removed.</p></div>
        <?php endif; ?>
        <p>
            <strong><?php echo esc_html((string) $total); ?></strong> active subscribers.
            <a class="button button-primary" style="margin-left:12px" href="<?php echo esc_url($export_url); ?>">Export CSV</a>
        </p>
        <p class="description">Export when you are ready to launch campaigns in any email tool.</p>
        <table class="widefat striped">
            <thead>
                <tr>
                    <th>Email</th>
                    <th>Source</th>
                    <th>Consented</th>
                    <th>Created</th>
                    <th>Status</th>
                    <th>Actions</th>
                </tr>
            </thead>
            <tbody>
                <?php if (empty($rows)) : ?>
                    <tr><td colspan="6">No subscribers yet.</td></tr>
                <?php else : ?>
                    <?php foreach ($rows as $row) : ?>
                        <?php
                        $delete_url = wp_nonce_url(
                            admin_url('admin.php?page=de-newsletter&de_newsletter_delete=1&id=' . (int) $row['id']),
                            'de_newsletter_delete_' . (int) $row['id']
                        );
                        ?>
                        <tr>
                            <td><?php echo esc_html($row['email']); ?></td>
                            <td><?php echo esc_html($row['source']); ?></td>
                            <td><?php echo esc_html($row['consented_at']); ?></td>
                            <td><?php echo esc_html($row['created_at']); ?></td>
                            <td><?php echo empty($row['unsubscribed_at']) ? 'subscribed' : 'unsubscribed'; ?></td>
                            <td>
                                <a
                                    class="button button-small"
                                    href="<?php echo esc_url($delete_url); ?>"
                                    onclick="return confirm('Remove this subscriber permanently?');"
                                >Remove</a>
                            </td>
                        </tr>
                    <?php endforeach; ?>
                <?php endif; ?>
            </tbody>
        </table>
    </div>
    <?php
}
