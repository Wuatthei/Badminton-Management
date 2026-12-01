<?php
declare(strict_types=1);

function bookingConfirmation(PDO $db,string $identity,mixed $id): array {
    if (!is_string($id) || !ctype_digit($id) || strlen($id)>19 || $id==='0') bookingFail('BOOKING_NOT_FOUND','Không tìm thấy đơn đặt sân.',404);
    $row=bookingRow($db,'SELECT b.*,c.name court_name FROM bookings b JOIN booking_courts c ON c.id=b.court_id WHERE b.id=? AND b.user_id=?',[$id,$identity]);
    if (!$row) bookingFail('BOOKING_NOT_FOUND','Không tìm thấy đơn đặt sân trong phiên này.',404);
    return [
        'id'=>(string)$row['id'],'code'=>'DS'.str_pad((string)$row['id'],4,'0',STR_PAD_LEFT),
        'courtId'=>$row['court_id'],'courtName'=>$row['court_name'],'date'=>$row['play_date'],'start'=>substr($row['start_time'],0,5),'end'=>substr($row['end_time'],0,5),
        'name'=>$row['contact_name'],'phone'=>$row['contact_phone'],'method'=>$row['method'],'status'=>$row['status'],'paymentStatus'=>$row['payment_status'],
        'paymentExpiresAt'=>$row['payment_expires_at'] === null ? null : strtotime($row['payment_expires_at']),
        'paymentHoldSeconds'=>$row['payment_expires_at'] === null ? null : max(1, strtotime($row['payment_expires_at']) - strtotime($row['created_at'])),
        'serverTime'=>time(),
        'paymentReportedAt'=>$row['payment_reported_at'],
        'total'=>(int)$row['total'],'services'=>bookingRows($db,'SELECT service_name name,quantity,unit_price unitPrice FROM booking_items WHERE booking_id=? ORDER BY service_id',[$id]),
    ];
}
function bookingReplay(PDO $db,string $identity,string $token,string $hash): ?array {
    $row=bookingRow($db,'SELECT id,request_hash FROM bookings WHERE user_id=? AND request_token=?',[$identity,$token]);
    if (!$row) return null;
    if (!hash_equals($row['request_hash'],$hash)) bookingFail('REQUEST_TOKEN_REUSED','Mã yêu cầu đã được sử dụng cho nội dung khác.',409);
    return bookingConfirmation($db,$identity,(string)$row['id']);
}
function bookingCreate(PDO $db,string $identity,array $body): array {
    $draft=bookingDraft($body);
    $token=strtolower(bookingString($body,'requestToken',36));
    $signature=bookingString($body,'quoteSignature',64);
    $agreed=$body['agreed'] ?? false;
    if (!preg_match('/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/D',$token) || !preg_match('/^[a-f0-9]{64}$/D',$signature)) {
        bookingFail('INVALID_TOKEN','Mã yêu cầu hoặc báo giá không hợp lệ.');
    }
    $hash=hash('sha256',json_encode([$draft,$signature,$agreed],JSON_THROW_ON_ERROR));
    // Replay must work even when the price, date or availability changed after a successful commit.
    $previous=bookingReplay($db,$identity,$token,$hash);
    if ($previous) return $previous;
    if ($agreed!==true || $draft['contactName']==='' || !preg_match('/^0[0-9]{9}$/D',$draft['contactPhone']) || !in_array($draft['method'],['cash','bank'],true)) {
        bookingFail('INVALID_CONFIRMATION','Kiểm tra họ tên, số điện thoại, phương thức thanh toán và đồng ý chính sách.');
    }
    $db->exec('SET SESSION innodb_lock_wait_timeout=3');
    for ($attempt=0;$attempt<3;$attempt++) {
        try {
            $db->exec('SET TRANSACTION ISOLATION LEVEL READ COMMITTED');
            $db->beginTransaction();
            // Acquire the court row before checking overlaps. All booking writers must follow this protocol.
            $court=bookingRow($db,'SELECT * FROM booking_courts WHERE id=? FOR UPDATE',[$draft['courtId']]);
            $previous=bookingReplay($db,$identity,$token,$hash);
            if ($previous) {
                $db->commit();
                return $previous;
            }
            if (!$court || $court['status']!=='active') bookingFail('COURT_UNAVAILABLE','Sân hiện không khả dụng.');
            $price=bookingQuote($db,$draft,true,$court);
            if (!hash_equals($price['signature'],$signature)) bookingFail('PRICE_CHANGED','Giá hoặc chính sách đã thay đổi. Vui lòng kiểm tra và xác nhận lại.',409);
            $hold = (int)bookingRow($db,'SELECT bank_hold_minutes FROM booking_settings WHERE id=1')['bank_hold_minutes'];
            $now = time();
            $expires = $draft['method'] === 'bank' && $price['total'] > 0
                ? date('Y-m-d H:i:s', min($now + max(1,$hold)*60, strtotime($draft['date'].' '.$draft['start']))) : null;
            bookingQuery($db,'INSERT INTO bookings (user_id,request_token,request_hash,court_id,play_date,start_time,end_time,duration,contact_name,contact_phone,note,promo_code,court_fee,service_fee,discount,total,method,created_at,payment_expires_at) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)',[
                $identity,$token,$hash,$court['id'],$draft['date'],$draft['start'],$draft['end'],(int)$draft['end']-(int)$draft['start'],
                $draft['contactName'],$draft['contactPhone'],$draft['note'],$draft['promoCode'] ?: null,$price['courtFee'],$price['serviceFee'],$price['discount'],$price['total'],$draft['method'],date('Y-m-d H:i:s',$now),$expires,
            ]);
            $id=$db->lastInsertId();
            foreach ($price['services'] as $item) {
                if ($item['kind']==='consumable') bookingQuery($db,'UPDATE booking_services SET stock=stock-? WHERE id=?',[$item['quantity'],$item['serviceId']]);
            }
            if ($draft['promoCode']!=='') bookingQuery($db,'UPDATE booking_promotions SET uses=uses+1 WHERE code=?',[$draft['promoCode']]);
            foreach ($price['services'] as $item) {
                bookingQuery($db,'INSERT INTO booking_items (booking_id,service_id,service_name,quantity,unit_price,kind) VALUES (?,?,?,?,?,?)',[$id,$item['serviceId'],$item['name'],$item['quantity'],$item['unitPrice'],$item['kind']]);
            }
            $result=bookingConfirmation($db,$identity,$id);
            $db->commit();
            return $result;
        } catch (PDOException $error) {
            if ($db->inTransaction()) $db->rollBack();
            $mysqlCode=(int)($error->errorInfo[1] ?? 0);
            if ($mysqlCode===1062) {
                $previous=bookingReplay($db,$identity,$token,$hash);
                if ($previous) return $previous;
            }
            if (!in_array($mysqlCode,[1205,1213],true)) throw $error;
            if ($attempt===2) bookingFail('BOOKING_BUSY','Hệ thống đang bận. Vui lòng gửi lại cùng yêu cầu.',503);
            usleep(random_int(40000,130000));
        } catch (Throwable $error) {
            if ($db->inTransaction()) $db->rollBack();
            throw $error;
        }
    }
    bookingFail('BOOKING_BUSY','Hệ thống đang bận.',503);
}
