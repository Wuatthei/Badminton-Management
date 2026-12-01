-- Select an empty badminton_management database before importing.
-- Shared schema and catalog only. No users or bookings.

/*M!999999\- enable the sandbox mode */ 

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;
/*!40103 SET @OLD_TIME_ZONE=@@TIME_ZONE */;
/*!40103 SET TIME_ZONE='+00:00' */;
/*!40014 SET @OLD_UNIQUE_CHECKS=@@UNIQUE_CHECKS, UNIQUE_CHECKS=0 */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*!40111 SET @OLD_SQL_NOTES=@@SQL_NOTES, SQL_NOTES=0 */;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `booking_courts` (
  `id` varchar(24) NOT NULL,
  `name` varchar(100) NOT NULL,
  `type` varchar(40) NOT NULL,
  `price` int(10) unsigned NOT NULL,
  `image` varchar(255) NOT NULL,
  `status` enum('active','maintenance','inactive') NOT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `booking_items` (
  `booking_id` bigint(20) unsigned NOT NULL,
  `service_id` varchar(24) NOT NULL,
  `service_name` varchar(100) NOT NULL,
  `quantity` smallint(5) unsigned NOT NULL,
  `unit_price` int(10) unsigned NOT NULL,
  `kind` enum('rental','consumable') NOT NULL,
  PRIMARY KEY (`booking_id`,`service_id`),
  KEY `rental_service` (`service_id`,`kind`,`booking_id`),
  CONSTRAINT `booking_items_ibfk_1` FOREIGN KEY (`booking_id`) REFERENCES `bookings` (`id`),
  CONSTRAINT `booking_items_ibfk_2` FOREIGN KEY (`service_id`) REFERENCES `booking_services` (`id`),
  CONSTRAINT `CONSTRAINT_1` CHECK (`quantity` > 0)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `booking_promotions` (
  `code` varchar(30) NOT NULL,
  `kind` enum('percent','fixed') NOT NULL,
  `amount` int(10) unsigned NOT NULL,
  `start_date` date NOT NULL,
  `end_date` date NOT NULL,
  `max_uses` int(10) unsigned DEFAULT NULL,
  `uses` int(10) unsigned NOT NULL DEFAULT 0,
  `active` tinyint(1) NOT NULL DEFAULT 1,
  PRIMARY KEY (`code`),
  CONSTRAINT `CONSTRAINT_1` CHECK (`start_date` <= `end_date`),
  CONSTRAINT `CONSTRAINT_2` CHECK (`kind` <> 'percent' or `amount` <= 100),
  CONSTRAINT `CONSTRAINT_3` CHECK (`max_uses` is null or `uses` <= `max_uses`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `booking_rates` (
  `id` varchar(24) NOT NULL,
  `court_id` varchar(24) DEFAULT NULL,
  `day_type` enum('all','weekday','weekend') NOT NULL,
  `start_time` time NOT NULL,
  `end_time` time NOT NULL,
  `price` int(10) unsigned NOT NULL,
  `active` tinyint(1) NOT NULL DEFAULT 1,
  PRIMARY KEY (`id`),
  KEY `court_id` (`court_id`),
  CONSTRAINT `booking_rates_ibfk_1` FOREIGN KEY (`court_id`) REFERENCES `booking_courts` (`id`),
  CONSTRAINT `CONSTRAINT_1` CHECK (`start_time` < `end_time`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `booking_services` (
  `id` varchar(24) NOT NULL,
  `name` varchar(100) NOT NULL,
  `type` varchar(40) NOT NULL,
  `kind` enum('rental','consumable') NOT NULL,
  `price` int(10) unsigned NOT NULL,
  `stock` int(10) unsigned NOT NULL,
  `active` tinyint(1) NOT NULL DEFAULT 1,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `booking_settings` (
  `id` tinyint(4) NOT NULL,
  `open_time` time NOT NULL,
  `close_time` time NOT NULL,
  `standard_price` int(10) unsigned NOT NULL,
  `booking_policy` varchar(500) NOT NULL,
  `cancellation_policy` varchar(500) NOT NULL,
  `bank_info` varchar(500) NOT NULL,
  `bank_hold_minutes` smallint(5) unsigned NOT NULL DEFAULT 15,
  PRIMARY KEY (`id`),
  CONSTRAINT `CONSTRAINT_1` CHECK (`open_time` < `close_time`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `bookings` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `user_id` char(32) CHARACTER SET ascii COLLATE ascii_general_ci NOT NULL,
  `request_token` char(36) CHARACTER SET ascii COLLATE ascii_general_ci NOT NULL,
  `request_hash` char(64) CHARACTER SET ascii COLLATE ascii_general_ci NOT NULL,
  `court_id` varchar(24) NOT NULL,
  `play_date` date NOT NULL,
  `start_time` time NOT NULL,
  `end_time` time NOT NULL,
  `duration` tinyint(3) unsigned NOT NULL,
  `contact_name` varchar(80) NOT NULL,
  `contact_phone` varchar(20) NOT NULL,
  `note` varchar(500) NOT NULL,
  `promo_code` varchar(30) DEFAULT NULL,
  `court_fee` bigint(20) unsigned NOT NULL,
  `service_fee` bigint(20) unsigned NOT NULL,
  `discount` bigint(20) unsigned NOT NULL,
  `total` bigint(20) unsigned NOT NULL,
  `method` enum('cash','bank') NOT NULL,
  `payment_status` enum('unpaid','paid','verifying','expired') NOT NULL DEFAULT 'unpaid',
  `payment_reported_at` datetime DEFAULT NULL,
  `source` enum('online') NOT NULL DEFAULT 'online',
  `status` enum('pending','confirmed','in_use','completed','cancelled') NOT NULL DEFAULT 'pending',
  `created_at` datetime NOT NULL,
  `payment_expires_at` datetime DEFAULT NULL,
  `expired_at` datetime DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `booking_request` (`user_id`,`request_token`),
  KEY `booking_schedule` (`court_id`,`play_date`,`start_time`,`end_time`,`status`),
  KEY `rental_schedule` (`play_date`,`start_time`,`end_time`,`status`),
  KEY `promo_code` (`promo_code`),
  KEY `booking_payment_due` (`payment_status`,`payment_expires_at`,`court_id`),
  CONSTRAINT `bookings_ibfk_1` FOREIGN KEY (`court_id`) REFERENCES `booking_courts` (`id`),
  CONSTRAINT `bookings_ibfk_2` FOREIGN KEY (`promo_code`) REFERENCES `booking_promotions` (`code`),
  CONSTRAINT `CONSTRAINT_1` CHECK (`start_time` < `end_time`),
  CONSTRAINT `CONSTRAINT_2` CHECK (`duration` > 0),
  CONSTRAINT `CONSTRAINT_3` CHECK (`total` = `court_fee` + `service_fee` - `discount`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `users` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `full_name` varchar(100) NOT NULL,
  `phone` varchar(15) NOT NULL,
  `email` varchar(255) NOT NULL,
  `password` varchar(255) NOT NULL,
  `role` enum('admin','customer','staff') NOT NULL DEFAULT 'customer',
  `terms_accepted` tinyint(1) NOT NULL DEFAULT 0,
  `status` enum('active','inactive','blocked') NOT NULL DEFAULT 'active',
  `created_at` datetime DEFAULT current_timestamp(),
  `updated_at` datetime DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`id`),
  UNIQUE KEY `phone` (`phone`),
  UNIQUE KEY `email` (`email`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;


/*M!999999\- enable the sandbox mode */ 

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;
/*!40103 SET @OLD_TIME_ZONE=@@TIME_ZONE */;
/*!40103 SET TIME_ZONE='+00:00' */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*!40111 SET @OLD_SQL_NOTES=@@SQL_NOTES, SQL_NOTES=0 */;

LOCK TABLES `booking_courts` WRITE;
/*!40000 ALTER TABLE `booking_courts` DISABLE KEYS */;
INSERT INTO `booking_courts` VALUES
('SAN01','Sân 01','Tiêu chuẩn',80000,'court-1.svg','active'),
('SAN02','Sân 02','Tiêu chuẩn',80000,'court-2.svg','active'),
('SAN03','Sân 03','Cao cấp',100000,'court-3.svg','active'),
('SAN04','Sân 04','Tiêu chuẩn',80000,'court-2.svg','maintenance');
/*!40000 ALTER TABLE `booking_courts` ENABLE KEYS */;
UNLOCK TABLES;

LOCK TABLES `booking_rates` WRITE;
/*!40000 ALTER TABLE `booking_rates` DISABLE KEYS */;
INSERT INTO `booking_rates` VALUES
('KG01',NULL,'weekday','06:00:00','17:00:00',80000,1),
('KG02',NULL,'weekday','17:00:00','23:00:00',120000,1),
('KG03',NULL,'weekend','06:00:00','23:00:00',130000,1);
/*!40000 ALTER TABLE `booking_rates` ENABLE KEYS */;
UNLOCK TABLES;

LOCK TABLES `booking_services` WRITE;
/*!40000 ALTER TABLE `booking_services` DISABLE KEYS */;
INSERT INTO `booking_services` VALUES
('DV01','Cho thuê vợt','Cho thuê','rental',30000,30,1),
('DV02','Cầu lông','Dụng cụ','consumable',25000,150,1),
('DV03','Nước suối','Đồ uống','consumable',10000,179,1),
('DV04','Nước thể thao','Đồ uống','consumable',20000,88,1),
('DV05','Cho thuê giày','Cho thuê','rental',40000,20,1),
('DV06','Khăn lạnh','Tiện ích','consumable',5000,199,1);
/*!40000 ALTER TABLE `booking_services` ENABLE KEYS */;
UNLOCK TABLES;

LOCK TABLES `booking_promotions` WRITE;
/*!40000 ALTER TABLE `booking_promotions` DISABLE KEYS */;
INSERT INTO `booking_promotions` VALUES
('CHAO10','percent',10,'2026-12-01','2027-01-30',100,0,1);
/*!40000 ALTER TABLE `booking_promotions` ENABLE KEYS */;
UNLOCK TABLES;

LOCK TABLES `booking_settings` WRITE;
/*!40000 ALTER TABLE `booking_settings` DISABLE KEYS */;
INSERT INTO `booking_settings` VALUES
(1,'06:00:00','23:00:00',80000,'Đặt sân từ 1 giờ. Vui lòng đến trước 10 phút để nhận sân.','Liên hệ nhân viên nếu cần thay đổi hoặc hủy lượt đặt.','Chuyển khoản qua VietQR. Thông tin tài khoản nhận tiền được hiển thị theo từng đơn đặt sân.',15);
/*!40000 ALTER TABLE `booking_settings` ENABLE KEYS */;
UNLOCK TABLES;
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;


UPDATE booking_promotions SET uses=0 WHERE uses<>0;
