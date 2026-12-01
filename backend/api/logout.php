<?php

declare(strict_types=1);

ini_set('display_errors', '0');
header('Content-Type: application/json; charset=UTF-8');
header('Cache-Control: no-store, private');

function logoutResponse(int $status, bool $success, string $message): void
{
    http_response_code($status);
    echo json_encode(['success' => $success, 'message' => $message], JSON_UNESCAPED_UNICODE);
    exit;
}

function logoutOrigin(string $url): ?string
{
    $parts = parse_url($url);
    if ($parts === false || !isset($parts['scheme'], $parts['host']) || isset($parts['user']) || isset($parts['pass'])) {
        return null;
    }
    $scheme = strtolower($parts['scheme']);
    if (!in_array($scheme, ['http', 'https'], true)) {
        return null;
    }
    $port = $parts['port'] ?? ($scheme === 'https' ? 443 : 80);
    return $scheme . '://' . strtolower($parts['host']) . ':' . $port;
}

if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') {
    header('Allow: POST');
    logoutResponse(405, false, 'Phương thức không được hỗ trợ.');
}

try {
    $isHttps = !empty($_SERVER['HTTPS']) && strtolower((string) $_SERVER['HTTPS']) !== 'off';
    $expectedOrigin = logoutOrigin(($isHttps ? 'https://' : 'http://') . ($_SERVER['HTTP_HOST'] ?? ''));
    if ($expectedOrigin === null) {
        throw new RuntimeException('Invalid server origin.');
    }

    // Header tùy chỉnh không thể được gửi bằng form liên website. JavaScript khác
    // origin phải qua CORS preflight; API không mở CORS và không chấp nhận OPTIONS.
    // Postman cần gửi cùng header, không cần body hay token trong URL.
    if (strtolower(trim($_SERVER['HTTP_X_REQUESTED_WITH'] ?? '')) !== 'xmlhttprequest') {
        logoutResponse(403, false, 'Yêu cầu đăng xuất không hợp lệ. Vui lòng thử lại từ website.');
    }
    foreach (['HTTP_ORIGIN', 'HTTP_REFERER'] as $header) {
        if (isset($_SERVER[$header]) && logoutOrigin($_SERVER[$header]) !== $expectedOrigin) {
            logoutResponse(403, false, 'Nguồn yêu cầu đăng xuất không được phép.');
        }
    }
    if (isset($_SERVER['HTTP_SEC_FETCH_SITE']) && !in_array(strtolower($_SERVER['HTTP_SEC_FETCH_SITE']), ['same-origin', 'none'], true)) {
        logoutResponse(403, false, 'Nguồn yêu cầu đăng xuất không được phép.');
    }

    // Dùng đúng thiết lập cookie/PHP Session của login.php, không đọc MySQL
    // và không ràng buộc role: admin, staff, customer đều hủy phiên như nhau.
    $basePath = rtrim(str_replace('\\', '/', dirname($_SERVER['SCRIPT_NAME'] ?? '/badminton-management/backend/api/logout.php', 3)), '/');
    ini_set('session.use_strict_mode', '1');
    ini_set('session.use_only_cookies', '1');
    session_set_cookie_params([
        'lifetime' => 0,
        'path' => $basePath . '/',
        'secure' => $isHttps,
        'httponly' => true,
        'samesite' => 'Lax',
    ]);
    if (!session_start()) {
        throw new RuntimeException('Unable to start session.');
    }

    $cookieName = session_name();
    $cookie = session_get_cookie_params();
    $_SESSION = [];
    if (!session_destroy()) {
        throw new RuntimeException('Unable to destroy session.');
    }
    if (!setcookie($cookieName, '', [
        'expires' => time() - 42000,
        'path' => $cookie['path'],
        'domain' => $cookie['domain'],
        'secure' => $cookie['secure'],
        'httponly' => $cookie['httponly'],
        'samesite' => $cookie['samesite'],
    ])) {
        throw new RuntimeException('Unable to expire session cookie.');
    }

    logoutResponse(200, true, 'Đăng xuất thành công!');
} catch (Throwable $exception) {
    logoutResponse(500, false, 'Đã xảy ra lỗi hệ thống. Vui lòng thử lại sau.');
}
