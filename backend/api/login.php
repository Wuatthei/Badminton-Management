<?php

declare(strict_types=1);

ini_set('display_errors', '0');
header('Content-Type: application/json; charset=UTF-8');
header('Cache-Control: no-store');

function loginResponse(int $status, bool $success, string $message, ?array $data = null, ?string $redirect = null): void
{
    http_response_code($status);
    $response = ['success' => $success, 'message' => $message];
    if ($success) {
        $response['data'] = $data;
    }
    if ($redirect !== null) {
        $response['redirect_url'] = $redirect;
    }
    echo json_encode($response, JSON_UNESCAPED_UNICODE);
    exit;
}

function publicLoginUser(array $user): array
{
    return [
        'id' => (int) $user['id'],
        'full_name' => $user['full_name'],
        'email' => $user['email'],
        'role' => $user['role'],
        'phone' => $user['phone'],
    ];
}

if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') {
    header('Allow: POST');
    loginResponse(405, false, 'Phương thức không được hỗ trợ.');
}

$contentType = strtolower(trim(explode(';', $_SERVER['CONTENT_TYPE'] ?? '')[0]));
if ($contentType !== 'application/json') {
    loginResponse(400, false, 'Vui lòng gửi dữ liệu JSON với Content-Type application/json.');
}

try {
    $input = json_decode(file_get_contents('php://input'), false, 512, JSON_THROW_ON_ERROR);
} catch (JsonException $exception) {
    loginResponse(400, false, 'Dữ liệu JSON không hợp lệ.');
}
if (!$input instanceof stdClass) {
    loginResponse(400, false, 'Dữ liệu đăng nhập phải là một đối tượng JSON.');
}

$action = $input->action ?? 'login';
if (!is_string($action) || !in_array($action, ['login', 'session'], true)) {
    loginResponse(400, false, 'Yêu cầu đăng nhập không hợp lệ.');
}

// Các trang đích theo vai trò đã tồn tại; không nhận URL hoặc vai trò chuyển hướng từ client.
$basePath = rtrim(str_replace('\\', '/', dirname($_SERVER['SCRIPT_NAME'] ?? '/badminton-management/backend/api/login.php', 3)), '/');
$redirects = [
    'admin' => $basePath . '/frontend/admin/dashboard.html',
    'staff' => $basePath . '/frontend/staff/dashboard.html',
    'customer' => $basePath . '/frontend/customer/courts.html',
];

try {
    // Cookie chỉ chứa Session ID; toàn bộ danh tính được giữ tại máy chủ.
    ini_set('session.use_strict_mode', '1');
    ini_set('session.use_only_cookies', '1');
    $isHttps = !empty($_SERVER['HTTPS']) && strtolower((string) $_SERVER['HTTPS']) !== 'off';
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

    // Kiểm tra phiên trong cùng API để các trang sau chuyển hướng dùng PHP Session,
    // thay vì guard cũ dựa vào vai trò trong LocalStorage. Không thêm API khác.
    if ($action === 'session') {
        if (($_SESSION['logged_in'] ?? false) !== true || !isset($_SESSION['user_id'])) {
            loginResponse(200, true, 'Chưa đăng nhập.');
        }
        require_once __DIR__ . '/../config/database.php';
        $conn->setAttribute(PDO::ATTR_EMULATE_PREPARES, false);
        $statement = $conn->prepare('SELECT id, full_name, phone, email, role, status FROM users WHERE id = :id LIMIT 1');
        $statement->execute([':id' => $_SESSION['user_id']]);
        $user = $statement->fetch();
        if (!$user || $user['status'] !== 'active' || !isset($redirects[$user['role']])) {
            $_SESSION = [];
            loginResponse(200, true, 'Phiên đăng nhập không còn hợp lệ.');
        }
        $_SESSION['full_name'] = $user['full_name'];
        $_SESSION['email'] = $user['email'];
        $_SESSION['role'] = $user['role'];
        loginResponse(200, true, 'Phiên đăng nhập hợp lệ.', publicLoginUser($user), $redirects[$user['role']]);
    }

    // Một lần đăng nhập thất bại không được giữ danh tính của phiên đăng nhập trước.
    $_SESSION = [];
    if (!isset($input->email, $input->password) || !is_string($input->email) || !is_string($input->password)) {
        loginResponse(400, false, 'Vui lòng nhập đầy đủ email và mật khẩu.');
    }
    $email = trim($input->email);
    // Tên biến riêng để không trùng $password trong file cấu hình kết nối PDO.
    $plainPassword = $input->password;
    if ($email === '' || $plainPassword === '') {
        loginResponse(400, false, 'Vui lòng nhập đầy đủ email và mật khẩu.');
    }
    if (mb_strlen($email, 'UTF-8') > 255 || !filter_var($email, FILTER_VALIDATE_EMAIL)) {
        loginResponse(400, false, 'Địa chỉ email không hợp lệ.');
    }

    require_once __DIR__ . '/../config/database.php';
    $conn->setAttribute(PDO::ATTR_EMULATE_PREPARES, false);
    $statement = $conn->prepare(
        'SELECT id, full_name, phone, email, password, role, status
         FROM users WHERE email = :email LIMIT 1'
    );
    $statement->execute([':email' => $email]);
    $user = $statement->fetch();
    // Không để bcrypt chấp nhận mật khẩu dài khác nhau nhưng trùng 72 byte đầu.
    $bcryptTooLong = $user && password_get_info($user['password'])['algoName'] === 'bcrypt' && strlen($plainPassword) > 72;
    if (!$user || str_contains($plainPassword, "\0") || $bcryptTooLong || !password_verify($plainPassword, $user['password'])) {
        loginResponse(401, false, 'Email hoặc mật khẩu không chính xác.');
    }

    // Chỉ tiết lộ trạng thái tài khoản sau khi mật khẩu đã được xác thực.
    if ($user['status'] === 'inactive') {
        loginResponse(403, false, 'Tài khoản của bạn hiện không hoạt động.');
    }
    if ($user['status'] === 'blocked') {
        loginResponse(403, false, 'Tài khoản của bạn đã bị khóa. Vui lòng liên hệ quản trị viên.');
    }
    if ($user['status'] !== 'active' || !isset($redirects[$user['role']])) {
        loginResponse(403, false, 'Tài khoản không được phép đăng nhập.');
    }

    if (!session_regenerate_id(true)) {
        throw new RuntimeException('Unable to regenerate session ID.');
    }
    $_SESSION = [
        'user_id' => (int) $user['id'],
        'full_name' => $user['full_name'],
        'email' => $user['email'],
        'role' => $user['role'],
        'logged_in' => true,
    ];
    loginResponse(200, true, 'Đăng nhập thành công!', publicLoginUser($user), $redirects[$user['role']]);
} catch (Throwable $exception) {
    loginResponse(500, false, 'Đã xảy ra lỗi hệ thống. Vui lòng thử lại sau.');
}
