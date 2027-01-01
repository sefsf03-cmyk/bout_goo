<?php
// rouad ibdae/config.php - Core Configuration, Security & Helpers
// ---------------------------------------------------------------
// 1. Database Connection (PDO)
// ---------------------------------------------------------------
$host = 'localhost';
$dbname = 'your_database';
$user = 'your_username';
$pass = 'your_password';

try {
    $pdo = new PDO("mysql:host=$host;dbname=$dbname;charset=utf8mb4", $user, $pass);
    $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
    $pdo->setAttribute(PDO::ATTR_DEFAULT_FETCH_MODE, PDO::FETCH_ASSOC);
} catch (PDOException $e) {
    error_log('DB Connection Failed: ' . $e->getMessage());
    die('Database connection failed. Check logs.');
}

// ---------------------------------------------------------------
// 2. Secure Session Management
// ---------------------------------------------------------------
if (session_status() !== PHP_SESSION_ACTIVE) {
    $cookieParams = session_get_cookie_params();
    session_set_cookie_params([
        $cookieParams['lifetime'] - time(),
        $cookieParams['path'],
        $cookieParams['domain'],
        true,   // secure
        true    // httponly
    ]);
    session_start();
}
// Prevent session fixation
if (empty($_SESSION['regenerated'])) {
    session_regenerate_id(true);
    $_SESSION['regenerated'] = true;
}

// ---------------------------------------------------------------
// 3. CSRF Protection
// ---------------------------------------------------------------
if (empty($_SESSION['csrf_token'])) {
    $_SESSION['csrf_token'] = bin2hex(random_bytes(32));
}
function generateCSRFToken(): string {
    return $_SESSION['csrf_token'];
}
function validateCSRFToken(?string $token): bool {
    if (!isset($_SESSION['csrf_token']) || !$token) return false;
    return hash_equals($_SESSION['csrf_token'], $token);
}

// ---------------------------------------------------------------
// 4. XSS Protection
// ---------------------------------------------------------------
function xssEscape(string $string): string {
    return htmlspecialchars(strip_tags($string), ENT_QUOTES, 'UTF-8');
}

// ---------------------------------------------------------------
// 5. Encryption (AES-256-GCM)
// ---------------------------------------------------------------
define('ENCRYPTION_KEY', 'replace-with-32-byte-secret'); // MUST be exactly 32 bytes for AES-256
function encrypt(string $data): string {
    $iv = random_bytes(12);
    $tag = '';
    $ciphertext = openssl_encrypt($data, 'AES-256-GCM', ENCRYPTION_KEY, 0, $iv, $tag);
    $tag = substr($tag, 0, 16);
    return base64_encode($iv . $tag . $ciphertext);
}
function decrypt(string $data): string {
    $raw = base64_decode($data);
    $iv = substr($raw, 0, 12);
    $tag = substr($raw, 12, 16);
    $ciphertext = substr($raw, 28);
    return openssl_decrypt($ciphertext, 'AES-256-GCM', ENCRYPTION_KEY, 0, $iv, $tag);
}

// ---------------------------------------------------------------
// 6. Rate Limiting (Login Attempts)
// ---------------------------------------------------------------
class LoginRateLimiter {
    private $maxAttempts = 5;
    private $timeout = 600; // 10 minutes
    public function check(): bool {
        $store = ROOT_DIR . '/../storage/rate_limit.json';
        if (!is_dir(dirname($store))) mkdir(dirname($store), 0755, true);
        $data = [];
        if (file_exists($store)) {
            $raw = file_get_contents($store);
            $data = json_decode($raw, true) ?? [];
            foreach ($data as $k => $v) {
                if (time() - $v['timestamp'] > $this->timeout) unset($data[$k]);
            }
        }
        $attempts = ($data['ip'] ?? ['count' => 0])['count'] + 1;
        if ($attempts > $this->maxAttempts) return false;
        $data['ip'] = ['count' => $attempts, 'timestamp' => time()];
        file_put_contents($store, json_encode($data));
        return true;
    }
}

// ---------------------------------------------------------------
// 7. Role & Permission Checks
// ---------------------------------------------------------------
function isLoggedIn(): bool {
    return isset($_SESSION['user_id']) && isset($_SESSION['user_role']);
}
function isAdmin(): bool {
    return isLoggedIn() && $_SESSION['user_role'] === 'admin';
}
function isMember(): bool {
    return isLoggedIn() && $_SESSION['user_role'] === 'member';
}
function requireLogin(): void {
    if (!isLoggedIn()) {
        header('Location: login.php');
        exit;
    }
}
function requireRole(string $role): void {
    requireLogin();
    $allowed = match(strtolower($role)) {
        'admin'    => isAdmin(),
        'member'   => isMember(),
        default    => false
    };
    if (!$allowed) {
        header('HTTP/1.1 403 Forbidden');
        exit('Access Denied.');
    }
}

// ---------------------------------------------------------------
// 8. New Device Detection
// ---------------------------------------------------------------
function detectNewDevice(): bool {
    if (!isLoggedIn()) return false;
    $identifier = $_SERVER['REMOTE_ADDR'] . '|' . ($_SERVER['HTTP_USER_AGENT'] ?? '');
    if (!isset($_SESSION['known_devices'])) {
        $_SESSION['known_devices'] = [];
    }
    if (in_array($identifier, $_SESSION['known_devices'])) return false;
    $_SESSION['known_devices'][] = $identifier;
    return true; // trigger notification/UI flow on next page load
}

// ---------------------------------------------------------------
// 9. Utility: Safe Redirect
// ---------------------------------------------------------------
function redirect(string $url): never {
    header('Location: ' . htmlspecialchars($url, ENT_QUOTES, 'UTF-8'));
    exit;
}