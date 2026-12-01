<?php
declare(strict_types=1);

const HOLDING_BOOKINGS = "('pending','confirmed','in_use','completed')";
const BOOKING_CONFLICT_MESSAGE = 'Khung giờ này vừa được khách hàng khác đặt. Vui lòng chọn khung giờ khác.';

function bookingString(array $data, string $key, int $max): string {
    $value=$data[$key] ?? '';
    if (!is_string($value) || mb_strlen($value)>$max) bookingFail('INVALID_BOOKING','Dữ liệu đặt sân không hợp lệ.');
    return trim($value);
}
function bookingDate(string $value): DateTimeImmutable {
    $day=DateTimeImmutable::createFromFormat('!Y-m-d',$value);
    if (!$day || $day->format('Y-m-d')!==$value || $value<date('Y-m-d')) bookingFail('INVALID_DATE','Vui lòng chọn ngày hợp lệ từ hôm nay trở đi.');
    return $day;
}
function bookingSettings(PDO $db): array {
    $settings=bookingRow($db,'SELECT LEFT(open_time,5) AS open,LEFT(close_time,5) AS close,standard_price standardPrice,booking_policy bookingPolicy,cancellation_policy cancellationPolicy,bank_info bankInfo FROM booking_settings WHERE id=1');
    if (!$settings) bookingFail('BOOKING_NOT_CONFIGURED','Cơ sở chưa được cấu hình đặt sân.',503);
    return $settings;
}
function bookingCatalog(PDO $db): array {
    return [
        'today'=>date('Y-m-d'),
        'settings'=>bookingSettings($db),
        'courts'=>bookingRows($db,'SELECT * FROM booking_courts ORDER BY id'),
        'services'=>bookingRows($db,"SELECT id,name,type,kind,price,stock,'active' status FROM booking_services WHERE active=1 ORDER BY id"),
    ];
}
function bookingCourt(PDO $db,string $id,bool $lock): array {
    $court=bookingRow($db,'SELECT * FROM booking_courts WHERE id=?'.($lock?' FOR UPDATE':''),[$id]);
    if (!$court || $court['status']!=='active') bookingFail('COURT_UNAVAILABLE','Sân hiện không khả dụng. Vui lòng chọn sân khác.');
    return $court;
}
function bookingAvailability(PDO $db,array $body): array {
    $court=bookingCourt($db,bookingString($body,'courtId',24),false);
    $date=bookingDate(bookingString($body,'date',10))->format('Y-m-d');
    $settings=bookingSettings($db);
    $taken=bookingRows($db,'SELECT LEFT(start_time,5) startHour, LEFT(end_time,5) endHour FROM bookings WHERE court_id=? AND play_date=? AND status IN '.HOLDING_BOOKINGS,[$court['id'],$date]);
    $slots=[];
    for ($hour=(int)$settings['open']; $hour<(int)$settings['close']; $hour++) {
        $start=sprintf('%02d:00',$hour);
        $end=sprintf('%02d:00',$hour+1);
        $available=strtotime("$date $start")>=time();
        foreach ($taken as $row) {
            if ($start<$row['endHour'] && $end>$row['startHour']) $available=false;
        }
        $slots[]=['start'=>$start,'end'=>$end,'available'=>$available];
    }
    $stock=[];
    $start=bookingString($body,'start',5);
    $end=bookingString($body,'end',5);
    $validTimes=array_column($slots,'available','start');
    if (isset($validTimes[$start]) && in_array($end,array_column($slots,'end'),true) && $start<$end) {
        foreach (bookingRows($db,'SELECT * FROM booking_services WHERE active=1 ORDER BY id') as $service) {
            $stock[$service['id']]=bookingServiceStock($db,$service,$date,$start,$end);
        }
    }
    return ['slots'=>$slots,'stock'=>(object)$stock];
}
function bookingDraft(array $body): array {
    $draft=[];
    foreach (['courtId'=>24,'date'=>10,'start'=>5,'end'=>5,'promoCode'=>30,'method'=>4,'contactName'=>80,'contactPhone'=>20,'note'=>500] as $key=>$max) {
        $draft[$key]=bookingString($body,$key,$max);
    }
    $draft['promoCode']=strtoupper($draft['promoCode']);
    $draft['services']=[];
    $items=$body['services'] ?? [];
    if (!is_array($items) || count($items)>100) bookingFail('INVALID_SERVICE','Danh sách dịch vụ không hợp lệ.');
    foreach ($items as $item) {
        if (!is_array($item)) bookingFail('INVALID_SERVICE','Dịch vụ không hợp lệ.');
        $id=bookingString($item,'serviceId',24);
        $quantity=$item['quantity'] ?? null;
        if ($id==='' || !is_int($quantity) || $quantity<0 || $quantity>999 || isset($draft['services'][$id])) bookingFail('INVALID_SERVICE','Số lượng dịch vụ phải là số nguyên hợp lệ.');
        if ($quantity>0) $draft['services'][$id]=$quantity;
    }
    ksort($draft['services'],SORT_STRING);
    return $draft;
}
function bookingServiceStock(PDO $db,array $service,string $date,string $start,string $end): int {
    if ($service['kind']==='consumable') return $service['stock'];
    $rows=bookingRows($db,'SELECT LEFT(b.start_time,5) startHour,LEFT(b.end_time,5) endHour,i.quantity FROM booking_items i JOIN bookings b ON b.id=i.booking_id WHERE i.service_id=? AND i.kind=\'rental\' AND b.play_date=? AND b.start_time<? AND b.end_time>? AND b.status IN '.HOLDING_BOOKINGS,[$service['id'],$date,$end,$start]);
    $peak=0;
    for ($hour=(int)$start; $hour<(int)$end; $hour++) {
        $from=sprintf('%02d:00',$hour);
        $to=sprintf('%02d:00',$hour+1);
        $used=0;
        foreach ($rows as $row) {
            if ($from<$row['endHour'] && $to>$row['startHour']) $used+=$row['quantity'];
        }
        $peak=max($peak,$used);
    }
    return max(0,$service['stock']-$peak);
}
function bookingQuote(PDO $db,array $draft,bool $lock,?array $court=null): array {
    $court ??=bookingCourt($db,$draft['courtId'],$lock);
    $date=$draft['date'];
    $day=bookingDate($date);
    $start=$draft['start'];
    $end=$draft['end'];
    $settings=bookingSettings($db);
    $hour='/^(?:[01][0-9]|2[0-3]):00$/D';
    if (!preg_match($hour,$start) || !preg_match($hour,$end) || $start>=$end || $start<$settings['open'] || $end>$settings['close']) {
        bookingFail('INVALID_TIME','Chọn tối thiểu 1 giờ nguyên tiếng trong giờ hoạt động.');
    }
    if (strtotime("$date $start")<time()) bookingFail('INVALID_TIME','Giờ bắt đầu đã qua. Vui lòng chọn giờ khác.');
    $conflict=bookingRow($db,'SELECT id FROM bookings WHERE court_id=? AND play_date=? AND start_time<? AND end_time>? AND status IN '.HOLDING_BOOKINGS.' LIMIT 1'.($lock?' FOR UPDATE':''),[$court['id'],$date,$end,$start]);
    if ($conflict) bookingFail('BOOKING_CONFLICT',BOOKING_CONFLICT_MESSAGE,409);
    $type=$day->format('N')>=6?'weekend':'weekday';
    $rates=bookingRows($db,"SELECT * FROM booking_rates WHERE active=1 AND (court_id=? OR court_id IS NULL) AND day_type IN ('all',?)",[$court['id'],$type]);
    $courtFee=0;
    for ($hour=(int)$start;$hour<(int)$end;$hour++) {
        $time=sprintf('%02d:00:00',$hour);
        $matching=array_filter($rates,fn($r)=>$r['start_time']<=$time && $r['end_time']>$time);
        $specific=array_filter($matching,fn($r)=>$r['court_id']!==null);
        $applicable=$specific ?: $matching;
        if (count($applicable)>1) bookingFail('RATE_OVERLAP','Bảng giá bị chồng lấn. Vui lòng liên hệ cơ sở.',409);
        $rule=reset($applicable);
        $courtFee+=$rule ? $rule['price']+($rule['court_id']===null?max(0,$court['price']-$settings['standardPrice']):0) : $court['price'];
    }
    $items=[];
    $serviceFee=0;
    foreach ($draft['services'] as $id=>$qty) {
        $service=bookingRow($db,'SELECT * FROM booking_services WHERE id=?'.($lock?' FOR UPDATE':''),[$id]);
        if (!$service || !$service['active'] || $qty>bookingServiceStock($db,$service,$date,$start,$end)) {
            bookingFail('SERVICE_UNAVAILABLE','Dịch vụ '.($service['name'] ?? $id).' không đủ số lượng hoặc đã ngừng phục vụ.',409);
        }
        $items[]=['serviceId'=>$service['id'],'name'=>$service['name'],'quantity'=>$qty,'unitPrice'=>(int)$service['price'],'kind'=>$service['kind']];
        $serviceFee+=$qty*$service['price'];
    }
    $discount=0;
    if ($draft['promoCode']!=='') {
        $promo=bookingRow($db,'SELECT * FROM booking_promotions WHERE code=?'.($lock?' FOR UPDATE':''),[$draft['promoCode']]);
        if (!$promo || !$promo['active'] || date('Y-m-d')<$promo['start_date'] || $date>$promo['end_date'] || ($promo['max_uses']!==null && $promo['uses'] >= $promo['max_uses'])) {
            bookingFail('PROMOTION_UNAVAILABLE','Mã khuyến mãi không hợp lệ hoặc đã hết lượt.',409);
        }
        $discount=min($courtFee,$promo['kind']==='percent'?(int)round($courtFee*$promo['amount']/100):$promo['amount']);
    }
    $price=['courtFee'=>$courtFee,'serviceFee'=>$serviceFee,'discount'=>$discount,'total'=>$courtFee+$serviceFee-$discount,'services'=>$items];
    $price['signature']=hash('sha256',json_encode([$price,$court['id'],$court['name'],$date,$start,$end,$draft['promoCode'],$settings],JSON_THROW_ON_ERROR));
    return $price;
}
