<?php

header("Content-Type: application/json; charset=UTF-8");

require_once __DIR__ . "/../config/database.php";

echo json_encode([
    "success" => true,
    "message" => "Kết nối cơ sở dữ liệu thành công"
], JSON_UNESCAPED_UNICODE);