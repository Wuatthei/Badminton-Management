<?php

declare(strict_types=1);

// API chỉ trả JSON; không hiển thị lỗi PHP/SQL hoặc thông tin kết nối.
ini_set('display_errors', '0');
header('Content-Type: application/json; charset=UTF-8');
header('Cache-Control: no-store');

function respond(int $status, bool $success, string $message): void
{
    http_response_code($status);
    echo json_encode([
        'success' => $success,
        'message' => $message,
    ], JSON_UNESCAPED_UNICODE);
    exit;
}

// So sánh tại MySQL để tuân theo đúng collation và UNIQUE của bảng hiện có.
function duplicateMessage(PDO $conn, string $email, string $phone): ?string
{
    $statement = $conn->prepare(
        'SELECT EXISTS(SELECT 1 FROM users WHERE email = :email) AS email_exists,
                EXISTS(SELECT 1 FROM users WHERE phone = :phone) AS phone_exists'
    );
    $statement->execute([':email' => $email, ':phone' => $phone]);
    $duplicates = $statement->fetch();

    if ($duplicates['email_exists']) {
        return 'Email này đã được sử dụng.';
    }
    if ($duplicates['phone_exists']) {
        return 'Số điện thoại này đã được sử dụng.';
    }
    return null;
}

if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') {
    header('Allow: POST');
    respond(405, false, 'Phương thức không được hỗ trợ.');
}

$contentType = strtolower(trim(explode(';', $_SERVER['CONTENT_TYPE'] ?? '')[0]));
if ($contentType !== 'application/json') {
    respond(400, false, 'Vui lòng gửi dữ liệu JSON với Content-Type application/json.');
}

try {
    $data = json_decode(file_get_contents('php://input'), false, 512, JSON_THROW_ON_ERROR);
} catch (JsonException $exception) {
    respond(400, false, 'Dữ liệu JSON không hợp lệ.');
}

if (!$data instanceof stdClass) {
    respond(400, false, 'Dữ liệu đăng ký phải là một đối tượng JSON.');
}

// Không ép mảng, số hoặc null thành chuỗi, đặc biệt với số điện thoại có số 0 đầu.
$requiredFields = [
    'full_name' => 'Họ và tên',
    'phone' => 'Số điện thoại',
    'email' => 'Email',
    'password' => 'Mật khẩu',
    'confirm_password' => 'Xác nhận mật khẩu',
];
foreach ($requiredFields as $field => $label) {
    if (!isset($data->$field) || !is_string($data->$field)) {
        respond(400, false, $label . ' phải là chuỗi và không được để trống.');
    }
}

$fullName = preg_replace('/^\s+|\s+$/u', '', $data->full_name);
$phone = trim($data->phone);
$email = trim($data->email);
// Giữ nguyên mật khẩu, bao gồm khoảng trắng ở đầu và cuối.
$plainPassword = $data->password;
$confirmPassword = $data->confirm_password;

if ($fullName === '') {
    respond(400, false, 'Họ và tên không được để trống.');
}
if (mb_strlen($fullName, 'UTF-8') > 100) {
    respond(400, false, 'Họ và tên không được vượt quá 100 ký tự.');
}
if (!preg_match('/^0[0-9]{9}$/D', $phone)) {
    respond(400, false, 'Số điện thoại phải gồm 10 chữ số và bắt đầu bằng số 0.');
}
if (mb_strlen($email, 'UTF-8') > 255 || !filter_var($email, FILTER_VALIDATE_EMAIL)) {
    respond(400, false, 'Email không hợp lệ hoặc vượt quá 255 ký tự.');
}
if (mb_strlen($plainPassword, 'UTF-8') < 8) {
    respond(400, false, 'Mật khẩu phải có ít nhất 8 ký tự.');
}
// Bcrypt không hỗ trợ byte NUL và chỉ xét 72 byte; tránh âm thầm cắt mật khẩu.
if (str_contains($plainPassword, "\0") || (PASSWORD_DEFAULT === PASSWORD_BCRYPT && strlen($plainPassword) > 72)) {
    respond(400, false, 'Mật khẩu không được chứa ký tự NUL hoặc vượt quá 72 byte UTF-8.');
}
if ($confirmPassword === '' || $plainPassword !== $confirmPassword) {
    respond(400, false, 'Xác nhận mật khẩu không khớp.');
}
if (($data->terms_accepted ?? false) !== true) {
    respond(400, false, 'Bạn phải đồng ý với điều khoản sử dụng.');
}

try {
    // Dùng lại duy nhất file kết nối PDO của dự án, không tạo hoặc sửa bảng.
    require_once __DIR__ . '/../config/database.php';
    $conn->setAttribute(PDO::ATTR_EMULATE_PREPARES, false);

    $duplicate = duplicateMessage($conn, $email, $phone);
    if ($duplicate !== null) {
        respond(409, false, $duplicate);
    }

    $hashedPassword = password_hash($plainPassword, PASSWORD_DEFAULT);
    $statement = $conn->prepare(
        'INSERT INTO users (full_name, phone, email, password, terms_accepted)
         VALUES (:full_name, :phone, :email, :password, :terms_accepted)'
    );

    try {
        // role, status, id và thời gian dùng mặc định MySQL; bỏ qua quyền gửi từ client.
        $statement->execute([
            ':full_name' => $fullName,
            ':phone' => $phone,
            ':email' => $email,
            ':password' => $hashedPassword,
            ':terms_accepted' => 1,
        ]);
    } catch (PDOException $exception) {
        // UNIQUE vẫn bảo vệ nếu hai request cùng vượt qua bước kiểm tra phía trên.
        if (($exception->errorInfo[1] ?? null) === 1062) {
            respond(409, false, duplicateMessage($conn, $email, $phone)
                ?? 'Email hoặc số điện thoại này đã được sử dụng.');
        }
        throw $exception;
    }

    respond(201, true, 'Đăng ký tài khoản thành công!');
} catch (Throwable $exception) {
    respond(500, false, 'Đã xảy ra lỗi hệ thống. Vui lòng thử lại sau.');
}
