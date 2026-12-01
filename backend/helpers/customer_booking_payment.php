<?php
declare(strict_types=1);

function bookingExpireCourt(PDO $db, string $courtId): void {
    $now = date('Y-m-d H:i:s');
    $db->exec("SET TRANSACTION ISOLATION LEVEL READ COMMITTED");
    $db->beginTransaction();
    try {
        bookingRow($db, 'SELECT id FROM booking_courts WHERE id = ? FOR UPDATE', [$courtId]);
        $expired = bookingRows($db, "SELECT id,promo_code FROM bookings WHERE court_id = ?
            AND method = 'bank' AND payment_status = 'unpaid' AND payment_reported_at IS NULL
            AND status IN ('pending','confirmed') AND payment_expires_at <= ? FOR UPDATE", [$courtId, $now]);
        $stock = [];
        $promos = [];
        foreach ($expired as $booking) {
            foreach (bookingRows($db, "SELECT service_id,quantity FROM booking_items WHERE booking_id = ? AND kind = 'consumable'", [$booking['id']]) as $item) {
                $id = $item['service_id'];
                $stock[$id] = ($stock[$id] ?? 0) + $item['quantity'];
            }
            if ($booking['promo_code'] !== null) {
                $code = $booking['promo_code'];
                $promos[$code] = ($promos[$code] ?? 0) + 1;
            }
            bookingQuery($db, "UPDATE bookings SET status='cancelled',payment_status='expired',expired_at=? WHERE id=?", [$now,$booking['id']]);
        }
        ksort($stock);
        foreach ($stock as $id => $quantity) {
            bookingQuery($db, 'UPDATE booking_services SET stock = stock + ? WHERE id = ?', [$quantity,$id]);
        }
        ksort($promos);
        foreach ($promos as $code => $uses) {
            bookingQuery($db, 'UPDATE booking_promotions SET uses = uses - LEAST(uses, ?) WHERE code = ?', [$uses,$code]);
        }
        $db->commit();
    } catch (Throwable $error) {
        if ($db->inTransaction()) $db->rollBack();
        throw $error;
    }
}

function bookingExpireDue(PDO $db): void {
    $courts = bookingRows($db, "SELECT DISTINCT court_id FROM bookings WHERE method='bank'
        AND payment_status='unpaid' AND payment_reported_at IS NULL AND status IN ('pending','confirmed')
        AND payment_expires_at <= ? ORDER BY court_id", [date('Y-m-d H:i:s')]);
    foreach ($courts as $court) bookingExpireCourt($db, $court['court_id']);
}

function bookingPaymentStatus(PDO $db, string $identity, mixed $id): array {
    $booking = bookingConfirmation($db,$identity,$id);
    if ($booking['paymentStatus'] === 'unpaid' && $booking['paymentExpiresAt'] !== null &&
        $booking['paymentExpiresAt'] <= time()) {
        bookingExpireCourt($db,$booking['courtId']);
        $booking = bookingConfirmation($db,$identity,$id);
    }
    return $booking;
}

function bookingReportTransfer(PDO $db, string $identity, mixed $id): array {
    $booking = bookingPaymentStatus($db,$identity,$id);
    $db->exec("SET TRANSACTION ISOLATION LEVEL READ COMMITTED");
    $db->beginTransaction();
    try {
        bookingRow($db, 'SELECT id FROM booking_courts WHERE id = ? FOR UPDATE', [$booking['courtId']]);
        $current = bookingConfirmation($db,$identity,$id);
        if ($current['method'] !== 'bank' || $current['total'] <= 0 ||
            ($current['paymentStatus'] !== 'expired' && !in_array($current['status'], ['pending','confirmed'], true))) {
            bookingFail('TRANSFER_REPORT_NOT_AVAILABLE','Đơn này không nhận thông báo chuyển khoản.',409);
        }
        $now = time();
        if ($current['paymentStatus'] === 'unpaid' && $current['paymentExpiresAt'] !== null && $current['paymentExpiresAt'] <= $now) {
            $db->commit();
            bookingExpireCourt($db,$current['courtId']);
            return bookingReportTransfer($db,$identity,$id);
        }
        if ($current['paymentReportedAt'] === null && in_array($current['paymentStatus'], ['unpaid','expired'], true)) {
            $status = $current['paymentStatus'] === 'expired' ? 'expired' : 'verifying';
            bookingQuery($db, 'UPDATE bookings SET payment_reported_at=?,payment_status=? WHERE id=? AND user_id=?
                AND payment_status=? AND payment_reported_at IS NULL', [date('Y-m-d H:i:s',$now),$status,$id,$identity,$current['paymentStatus']]);
        }
        $result = bookingConfirmation($db,$identity,$id);
        $db->commit();
        return $result;
    } catch (Throwable $error) {
        if ($db->inTransaction()) $db->rollBack();
        throw $error;
    }
}

function bookingGenerateQr(PDO $db, string $identity, mixed $id): array {
    $booking = bookingPaymentStatus($db, $identity, $id);
    if ($booking['method'] !== 'bank' || $booking['paymentStatus'] !== 'unpaid' ||
        !in_array($booking['status'], ['pending', 'confirmed'], true) || $booking['total'] <= 0) {
        bookingFail('QR_NOT_AVAILABLE', 'Đơn này hiện không thể tạo mã chuyển khoản.', 409);
    }

    if ($booking['paymentReportedAt'] !== null) {
        bookingFail('TRANSFER_REPORTED', 'Bạn đã gửi thông báo chuyển khoản. Đơn đang chờ đối soát.', 409);
    }

    $bank = require __DIR__ . '/../config/booking_bank.php';
    $query = http_build_query([
        'amount' => $booking['total'],
        'addInfo' => $booking['code'],
        'accountName' => $bank['accountName'],
    ], '', '&', PHP_QUERY_RFC3986);

    return [
        'bank' => $bank,
        'amount' => $booking['total'],
        'bookingCode' => $booking['code'],
        'paymentStatus' => $booking['paymentStatus'],
        'qrUrl' => 'https://img.vietqr.io/image/' . $bank['bin'] . '-' . $bank['accountNumber'] . '-compact2.png?' . $query,
    ];
}


function bookingDownloadQr(PDO $db, string $identity, mixed $id): never {
    $qr = bookingGenerateQr($db,$identity,$id);
    // Quick Link serves compact2 as SVG and redirects the PNG path.
    $curl = curl_init(str_replace('-compact2.png?','-compact2.svg?',$qr['qrUrl']));
    $image = '';
    curl_setopt_array($curl, [
        CURLOPT_TIMEOUT => 8,
        CURLOPT_CONNECTTIMEOUT => 4,
        CURLOPT_FOLLOWLOCATION => false,
        CURLOPT_WRITEFUNCTION => static function ($curl,string $chunk) use (&$image): int {
            if (strlen($image) + strlen($chunk) > 2000000) return 0;
            $image .= $chunk;
            return strlen($chunk);
        },
    ]);
    $ok = curl_exec($curl);
    $status = curl_getinfo($curl,CURLINFO_RESPONSE_CODE);
    $type = strtolower(trim(explode(';',(string)curl_getinfo($curl,CURLINFO_CONTENT_TYPE))[0]));
    curl_close($curl);
    $extension = ['image/png'=>'png','image/svg+xml'=>'svg'][$type] ?? null;
    if (!$ok || $status !== 200 || $extension === null || $image === '') {
        bookingFail('QR_DOWNLOAD_UNAVAILABLE','Chưa tải được ảnh VietQR. Vui lòng thử lại.',502);
    }
    // Check again after contacting the image provider, in case the hold ended meanwhile.
    bookingGenerateQr($db,$identity,$id);
    header('Content-Type: '.$type);
    header('X-Content-Type-Options: nosniff');
    header('Content-Security-Policy: sandbox');
    header('Content-Disposition: attachment; filename="VietQR-'.$qr['bookingCode'].'.'.$extension.'"');
    echo $image;
    exit;
}
