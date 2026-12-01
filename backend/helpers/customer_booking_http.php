<?php
declare(strict_types=1);

date_default_timezone_set('Asia/Ho_Chi_Minh');

final class BookingFailure extends RuntimeException {
    public function __construct(public readonly string $errorCode, string $message, int $status = 422) {
        parent::__construct($message, $status);
    }
}
function bookingFail(string $code, string $message, int $status = 422): never {
    throw new BookingFailure($code, $message, $status);
}
function bookingQuery(PDO $db, string $sql, array $args = []): PDOStatement {
    $stmt = $db->prepare($sql);
    $stmt->execute($args);
    return $stmt;
}
function bookingRows(PDO $db, string $sql, array $args = []): array {
    return bookingQuery($db, $sql, $args)->fetchAll();
}
function bookingRow(PDO $db, string $sql, array $args = []): ?array {
    return bookingQuery($db, $sql, $args)->fetch() ?: null;
}
function bookingRequireCustomer(PDO $db): string {
    // Reuse the PHP session issued by login.php and invalidated by logout.php.
    if (!isset($_COOKIE[session_name()])) {
        bookingFail('LOGIN_REQUIRED','Vui lòng đăng nhập để đặt sân hoặc xem đơn.',401);
    }
    $projectPath = rtrim(dirname($_SERVER['SCRIPT_NAME'] ?? '', 4), '/');
    session_cache_limiter('');
    if (!session_start([
        'read_and_close' => true,
        'use_strict_mode' => 1,
        'use_only_cookies' => 1,
        'cookie_path' => $projectPath . '/',
        'cookie_httponly' => true,
        'cookie_samesite' => 'Lax',
        'cookie_secure' => !empty($_SERVER['HTTPS']) && strtolower((string)$_SERVER['HTTPS']) !== 'off',
    ])) {
        bookingFail('SESSION_UNAVAILABLE','Không thể đọc phiên đăng nhập.',503);
    }
    $id = $_SESSION['user_id'] ?? null;
    if (($_SESSION['logged_in'] ?? false) !== true || !is_int($id) || $id <= 0) {
        bookingFail('LOGIN_REQUIRED','Vui lòng đăng nhập để đặt sân hoặc xem đơn.',401);
    }
    $user = bookingRow($db,'SELECT id, role, status FROM users WHERE id = ?',[$id]);
    if (!$user || $user['status'] !== 'active') {
        bookingFail('LOGIN_REQUIRED','Phiên đăng nhập không còn hợp lệ.',401);
    }
    if ($user['role'] !== 'customer') {
        bookingFail('CUSTOMER_REQUIRED','Chỉ khách hàng được sử dụng chức năng đặt sân trực tuyến.',403);
    }
    // The prefix keeps account owners separate from legacy hexadecimal browser identities.
    return 'user:' . $user['id'];
}
require_once __DIR__ . '/customer_booking_payment.php';

function bookingEndpoint(string $action): never {
    header('Content-Type: application/json; charset=UTF-8');
    header('Cache-Control: no-store');
    try {
        if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') bookingFail('METHOD_NOT_ALLOWED','Chỉ hỗ trợ POST.',405);
        if (!preg_match('/^application\/json(?:\s*;|$)/i', $_SERVER['CONTENT_TYPE'] ?? '')) bookingFail('JSON_REQUIRED','Yêu cầu phải là JSON.',415);
        $body = json_decode(file_get_contents('php://input',false,null,0,65536),true,32,JSON_THROW_ON_ERROR);
        if (!is_array($body)) bookingFail('INVALID_JSON','Dữ liệu không hợp lệ.',400);
        require __DIR__ . '/../config/database.php';
        $conn->setAttribute(PDO::ATTR_EMULATE_PREPARES,false);
        $identity = in_array($action, ['catalog','availability','quote'], true) ? null : bookingRequireCustomer($conn);
        if (in_array($action, ['availability','quote','create'], true)) bookingExpireDue($conn);
        $data = match ($action) {
            'catalog' => bookingCatalog($conn),
            'availability' => bookingAvailability($conn,$body),
            'quote' => bookingQuote($conn,bookingDraft($body),false),
            'create' => bookingCreate($conn,$identity,$body),
            'report-transfer' => bookingReportTransfer($conn, $identity, $body['booking_id'] ?? null),
            'generate-qr' => bookingGenerateQr($conn, $identity, $body['booking_id'] ?? null),
            'payment-status' => bookingPaymentStatus($conn, $identity, $body['booking_id'] ?? null),
            'download-qr' => bookingDownloadQr($conn, $identity, $body['booking_id'] ?? null),
            'confirmation' => bookingPaymentStatus($conn,$identity,$body['id'] ?? null),
        };
        echo json_encode(['success'=>true,'data'=>$data],JSON_THROW_ON_ERROR|JSON_UNESCAPED_UNICODE);
    } catch (Throwable $error) {
        if (isset($conn) && $conn->inTransaction()) $conn->rollBack();
        if ($error instanceof BookingFailure) {
            http_response_code($error->getCode());
            $code=$error->errorCode;
            $message=$error->getMessage();
        } elseif ($error instanceof JsonException) {
            http_response_code(400);
            $code='INVALID_JSON';
            $message='Dữ liệu JSON không hợp lệ.';
        } else {
            error_log('Booking: ' . $error->getMessage());
            http_response_code(500);
            $code='BOOKING_ERROR';
            $message='Không thể xử lý đặt sân. Vui lòng thử lại.';
        }
        echo json_encode(['success'=>false,'error_code'=>$code,'message'=>$message],JSON_UNESCAPED_UNICODE);
    }
    exit;
}
