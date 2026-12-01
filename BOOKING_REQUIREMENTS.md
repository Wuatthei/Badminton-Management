# BOOKING_REQUIREMENTS.md

# ĐẶC TẢ VÀ YÊU CẦU TRIỂN KHAI NGHIỆP VỤ ĐẶT SÂN CẦU LÔNG TRỰC TUYẾN – SMASH CLUB

## 1. Mục tiêu dự án

Hoàn thiện toàn bộ nghiệp vụ đặt sân cầu lông trực tuyến dành cho Customer, từ cơ sở dữ liệu MySQL, Backend PHP, REST API đến kết nối Frontend hiện tại.

Khách hàng có thể thực hiện quy trình đặt sân gồm 7 bước:

1. Chọn sân.
2. Chọn ngày.
3. Chọn khung giờ.
4. Chọn dịch vụ.
5. Kiểm tra thông tin và áp dụng khuyến mãi.
6. Chọn phương thức thanh toán.
7. Xác nhận đặt sân.

Sau khi đặt sân thành công, dữ liệu phải được lưu thực tế vào MySQL, hiển thị thông tin xác nhận và cập nhật lịch trống của sân.

Không chỉ xây dựng giao diện mô phỏng. Phải triển khai đầy đủ nghiệp vụ thực tế từ Frontend đến Database.

Chỉ tập trung vào nghiệp vụ đặt sân trực tuyến, không mở rộng sang các nghiệp vụ khác.

---

## 2. Môi trường và công nghệ sử dụng

### 2.1. Thông tin dự án

- Tên dự án: Smash Club – Badminton Management.
- Thư mục dự án: `D:\xampp\htdocs\badminton-management`
- Địa chỉ website: `http://localhost:9000/badminton-management/`
- Database Name: `badminton_management`.
- Database Host: `localhost`.
- MySQL Port: `3307`.
- Apache HTTP Port: `9000`.
- Apache HTTPS Port: `443`.
- Múi giờ: `Asia/Ho_Chi_Minh`.
- Đơn vị tiền tệ: VNĐ.

Địa chỉ phpMyAdmin:

`http://localhost:9000/phpmyadmin/index.php?route=/database/structure&db=badminton_management`

### 2.2. Công nghệ bắt buộc

Frontend:

- HTML5.
- CSS3.
- Vanilla JavaScript.
- Fetch API.
- Async/Await.
- JSON.

Backend:

- PHP thuần.
- PHP PDO.
- Prepared Statement.
- PHP Session hoặc cơ chế xác thực Backend hiện có.
- REST API hoặc HTTP JSON API.

Database:

- MySQL/MariaDB.
- InnoDB.
- UTF8MB4.
- Primary Key.
- Foreign Key.
- Index.
- Database Transaction.

Công cụ phát triển:

- Visual Studio Code.
- XAMPP.
- phpMyAdmin.
- Postman.

### 2.3. Quy định công nghệ

Không sử dụng:

- React.
- Vue.
- Angular.
- Laravel.
- Node.js.
- Express.
- TypeScript.
- Framework mới không được quy định trong dự án.

Đọc AGENTS.md để hiểu kiến trúc và quy định chung.

Nếu AGENTS.md vẫn quy định chỉ sử dụng Mock Data và LocalStorage, cần cập nhật quy định đó cho riêng phạm vi nghiệp vụ đặt sân, vì yêu cầu lần này là triển khai Backend PHP và MySQL thực tế.

Không chuyển đổi các nghiệp vụ khác sang Backend khi chưa được yêu cầu.

---

## 3. Yêu cầu kiểm tra mã nguồn hiện tại

Trước khi viết code, phải:

- Đọc toàn bộ AGENTS.md.
- Đọc toàn bộ BOOKING_REQUIREMENTS.md.
- Kiểm tra cấu trúc thư mục dự án.
- Kiểm tra các file HTML, CSS, JavaScript hiện có.
- Kiểm tra giao diện đặt sân 7 bước.
- Kiểm tra Mock Data và Mock Service.
- Kiểm tra cách sử dụng LocalStorage.
- Kiểm tra cơ chế đăng nhập và phân quyền.
- Kiểm tra các file PHP hiện có.
- Kiểm tra kết nối MySQL.
- Kiểm tra cấu trúc database badminton_management.
- Kiểm tra các bảng, cột, khóa chính, khóa ngoại, index và dữ liệu hiện có.
- Xác định những thành phần có thể tái sử dụng.
- Xác định những thành phần cần bổ sung.

Không tạo lại chức năng đã có nếu có thể tái sử dụng.

Không tự ý xóa bảng, xóa dữ liệu hoặc thay đổi cấu trúc ảnh hưởng đến các nghiệp vụ khác.

Nếu phát hiện mâu thuẫn hoặc thay đổi có nguy cơ mất dữ liệu, phải báo cáo rõ trước khi thực hiện thao tác phá hủy dữ liệu.

---

## 4. Kiến trúc hệ thống

Áp dụng kiến trúc phân tách Frontend, Backend và Database.

```text
CUSTOMER
    |
    v
FRONTEND
HTML + CSS + Vanilla JavaScript
    |
    v
JAVASCRIPT API SERVICE
Fetch API + JSON
    |
    v
PHP BACKEND API
Authentication
Validation
Business Logic
    |
    v
DATABASE ACCESS
PDO + Prepared Statement
    |
    v
MYSQL DATABASE
badminton_management
```

Nguyên tắc:

- Frontend chịu trách nhiệm hiển thị và tương tác.
- Backend chịu trách nhiệm xác thực, kiểm tra dữ liệu và xử lý nghiệp vụ.
- Database chịu trách nhiệm lưu trữ dữ liệu chính thức.
- Frontend không được kết nối trực tiếp MySQL.
- Frontend không được tự quyết định giá tiền cuối cùng.
- Frontend không được tự quyết định trạng thái đơn đặt sân.
- Không sử dụng LocalStorage làm nguồn dữ liệu chính thức của đơn đặt sân.
- Có thể sử dụng LocalStorage hoặc SessionStorage để lưu bản nháp đặt sân.
- Không duy trì hai nguồn dữ liệu đặt sân độc lập.

---

# PHẦN I. THIẾT KẾ CƠ SỞ DỮ LIỆU

## 5. Danh sách bảng cần thiết

| STT | Tên bảng đề xuất | Chức năng |
|---|---|---|
| 1 | users | Thông tin tài khoản người dùng |
| 2 | court_types | Loại sân cầu lông |
| 3 | courts | Danh sách sân |
| 4 | court_prices | Bảng giá thuê sân |
| 5 | bookings | Đơn đặt sân |
| 6 | services | Dịch vụ đi kèm |
| 7 | booking_services | Chi tiết dịch vụ đặt sân |
| 8 | promotions | Mã khuyến mãi |
| 9 | payment_methods | Phương thức thanh toán |

Đây là cấu trúc đề xuất.

Nếu database hiện tại đã có bảng thực hiện chức năng tương đương, phải ưu tiên tái sử dụng bảng hiện có và ánh xạ dữ liệu phù hợp.

Không tạo bảng trùng lặp chỉ vì tên bảng khác với tài liệu.

## 6. Chi tiết các bảng

### 6.1. Bảng users

Lưu thông tin người dùng.

| Tên cột | Kiểu dữ liệu | Ràng buộc |
|---|---|---|
| id | INT | PK, AUTO_INCREMENT |
| full_name | VARCHAR(100) | NOT NULL |
| phone | VARCHAR(15) | NOT NULL |
| email | VARCHAR(150) | UNIQUE |
| password_hash | VARCHAR(255) | NOT NULL |
| role | ENUM | admin, staff, customer |
| status | ENUM | active, inactive |
| created_at | DATETIME | DEFAULT CURRENT_TIMESTAMP |
| updated_at | DATETIME | |

Yêu cầu:

- Tái sử dụng bảng tài khoản hiện có.
- Không tạo lại hệ thống quản lý người dùng.
- Lấy người đặt sân từ phiên đăng nhập Backend.
- Không tin tưởng user_id do Frontend tự gửi lên.
- Không lưu mật khẩu dạng văn bản thuần.

### 6.2. Bảng court_types

| Tên cột | Kiểu dữ liệu | Ràng buộc |
|---|---|---|
| id | INT | PK, AUTO_INCREMENT |
| name | VARCHAR(100) | NOT NULL |
| description | TEXT | NULL |

Dữ liệu mẫu:

| ID | Tên loại sân |
|---|---|
| 1 | Tiêu chuẩn |
| 2 | Cao cấp |

### 6.3. Bảng courts

| Tên cột | Kiểu dữ liệu | Ràng buộc |
|---|---|---|
| id | INT | PK, AUTO_INCREMENT |
| court_type_id | INT | FK → court_types |
| court_code | VARCHAR(20) | UNIQUE |
| court_name | VARCHAR(100) | NOT NULL |
| image_url | VARCHAR(255) | NULL |
| description | TEXT | NULL |
| status | ENUM | active, inactive, maintenance |
| created_at | DATETIME | DEFAULT CURRENT_TIMESTAMP |
| updated_at | DATETIME | |

Dữ liệu tham khảo theo giao diện:

| Sân | Loại sân | Giá thuê từ |
|---|---|---|
| Sân 01 | Tiêu chuẩn | 80.000 đ/giờ |
| Sân 02 | Tiêu chuẩn | 80.000 đ/giờ |
| Sân 03 | Tiêu chuẩn | 80.000 đ/giờ |
| Sân 04 | Tiêu chuẩn | 80.000 đ/giờ |
| Sân 05 | Tiêu chuẩn | 80.000 đ/giờ |
| Sân 06 | Cao cấp | 120.000 đ/giờ |

Chỉ sân có status = active mới được phép đặt.

Không ghi đè dữ liệu sân hiện có bằng dữ liệu mẫu.

### 6.4. Bảng court_prices

Quản lý giá thuê sân theo ngày trong tuần và khung giờ.

| Tên cột | Kiểu dữ liệu | Ràng buộc |
|---|---|---|
| id | INT | PK, AUTO_INCREMENT |
| court_type_id | INT | FK → court_types |
| day_of_week | TINYINT | Từ 1 đến 7 |
| start_time | TIME | NOT NULL |
| end_time | TIME | NOT NULL |
| price_per_hour | DECIMAL(12,2) | NOT NULL |
| price_type | ENUM | peak, off_peak |
| status | ENUM | active, inactive |

Quy ước ngày:

- 1: Thứ Hai.
- 2: Thứ Ba.
- 3: Thứ Tư.
- 4: Thứ Năm.
- 5: Thứ Sáu.
- 6: Thứ Bảy.
- 7: Chủ nhật.

Bảng giá tham khảo nếu chưa có cấu hình:

| Loại sân | Khung giờ | Giá/giờ |
|---|---|---|
| Tiêu chuẩn | 06:00 – 17:00 | 80.000 đ |
| Tiêu chuẩn | 17:00 – 23:00 | 120.000 đ |
| Cao cấp | 06:00 – 17:00 | 120.000 đ |
| Cao cấp | 17:00 – 23:00 | 160.000 đ |

Yêu cầu:

- Ưu tiên bảng giá hiện có trong dự án.
- Nếu dự án hỗ trợ giá riêng từng sân thì giữ nguyên khả năng đó.
- Không hardcode giá thuê trong JavaScript hoặc PHP.
- Không cho phép các quy tắc giá chồng chéo gây tính giá không xác định.
- Nếu khung giờ chưa có bảng giá hợp lệ thì không cho phép đặt.
- Giá thuê phải được lấy từ database.

### 6.5. Bảng bookings

Đây là bảng trung tâm của nghiệp vụ đặt sân.

| Tên cột | Kiểu dữ liệu | Ràng buộc |
|---|---|---|
| id | INT | PK, AUTO_INCREMENT |
| booking_code | VARCHAR(30) | UNIQUE |
| user_id | INT | FK → users |
| court_id | INT | FK → courts |
| promotion_id | INT | FK → promotions, NULL |
| payment_method_id | INT | FK → payment_methods |
| customer_name | VARCHAR(100) | NOT NULL |
| customer_phone | VARCHAR(15) | NOT NULL |
| booking_date | DATE | NOT NULL |
| start_time | TIME | NOT NULL |
| end_time | TIME | NOT NULL |
| court_fee | DECIMAL(12,2) | NOT NULL |
| service_fee | DECIMAL(12,2) | DEFAULT 0 |
| discount_amount | DECIMAL(12,2) | DEFAULT 0 |
| total_amount | DECIMAL(12,2) | NOT NULL |
| note | TEXT | NULL |
| agreed_policy | BOOLEAN | DEFAULT FALSE |
| policy_accepted_at | DATETIME | NULL |
| booking_status | ENUM | DEFAULT pending |
| payment_status | ENUM | DEFAULT unpaid |
| request_token | VARCHAR(100) | NOT NULL |
| request_hash | VARCHAR(64) | NOT NULL |
| created_at | DATETIME | DEFAULT CURRENT_TIMESTAMP |
| updated_at | DATETIME | |
| cancelled_at | DATETIME | NULL |
| cancel_reason | TEXT | NULL |

Tạo ràng buộc UNIQUE cho cặp user_id và request_token.

request_hash dùng để xác định nội dung yêu cầu tương ứng với request_token, tránh tái sử dụng cùng token cho hai đơn khác nhau.

Trạng thái đặt sân:

| Giá trị | Ý nghĩa |
|---|---|
| pending | Chờ xác nhận |
| confirmed | Đã xác nhận |
| in_use | Đang sử dụng |
| completed | Hoàn thành |
| cancelled | Đã hủy |

Trạng thái thanh toán:

| Giá trị | Ý nghĩa |
|---|---|
| unpaid | Chưa thanh toán |
| paid | Đã thanh toán |

Đơn mới mặc định:

- booking_status = pending.
- payment_status = unpaid.

Lưu tên và số điện thoại tại thời điểm đặt sân để bảo toàn lịch sử đơn.

Lưu giá tiền tại thời điểm đặt, không tính lại đơn cũ theo bảng giá mới.

Nếu cần lưu chi tiết đơn giá từng giờ để đối chiếu lịch sử, có thể bổ sung bảng booking_price_details hoặc tái sử dụng cấu trúc tương đương hiện có.

### 6.6. Bảng services

| Tên cột | Kiểu dữ liệu | Ràng buộc |
|---|---|---|
| id | INT | PK, AUTO_INCREMENT |
| service_name | VARCHAR(100) | NOT NULL |
| service_type | ENUM | rental, product |
| unit | VARCHAR(30) | NOT NULL |
| price | DECIMAL(12,2) | NOT NULL |
| stock_quantity | INT | DEFAULT 0 |
| description | TEXT | NULL |
| status | ENUM | active, inactive |
| created_at | DATETIME | |
| updated_at | DATETIME | |

Dữ liệu mẫu theo giao diện hiện tại:

| Dịch vụ | Đơn giá | Số lượng | Loại |
|---|---|---|---|
| Cho thuê vợt | 30.000 | 30 | rental |
| Cầu lông | 25.000 | 150 | product |
| Nước suối | 10.000 | 164 | product |
| Nước thể thao | 20.000 | 90 | product |
| Cho thuê giày | 40.000 | 20 | rental |
| Khăn lạnh | 5.000 | 200 | product |

Không ghi đè tồn kho thực tế.

### 6.7. Bảng booking_services

| Tên cột | Kiểu dữ liệu | Ràng buộc |
|---|---|---|
| id | INT | PK, AUTO_INCREMENT |
| booking_id | INT | FK → bookings |
| service_id | INT | FK → services |
| quantity | INT | NOT NULL |
| unit_price | DECIMAL(12,2) | NOT NULL |
| subtotal | DECIMAL(12,2) | NOT NULL |

Ràng buộc:

- quantity > 0.
- unit_price >= 0.
- subtotal = quantity × unit_price.
- UNIQUE(booking_id, service_id).

Lưu đơn giá tại thời điểm đặt sân.

Không tạo bản ghi booking_services đối với dịch vụ có quantity = 0.

### 6.8. Bảng promotions

| Tên cột | Kiểu dữ liệu | Ràng buộc |
|---|---|---|
| id | INT | PK, AUTO_INCREMENT |
| promotion_code | VARCHAR(30) | UNIQUE |
| promotion_name | VARCHAR(100) | NOT NULL |
| discount_type | ENUM | percentage, fixed |
| discount_value | DECIMAL(12,2) | NOT NULL |
| min_order_amount | DECIMAL(12,2) | DEFAULT 0 |
| max_discount | DECIMAL(12,2) | NULL |
| start_date | DATETIME | NOT NULL |
| end_date | DATETIME | NOT NULL |
| usage_limit | INT | NULL |
| used_count | INT | DEFAULT 0 |
| status | ENUM | active, inactive |

Mã khuyến mãi tham khảo:

- promotion_code: CHAO10.
- discount_type: percentage.
- discount_value: 10.
- Phạm vi giảm giá: Tiền thuê sân.

Không tự ý thay đổi chương trình khuyến mãi hiện có.

### 6.9. Bảng payment_methods

| Tên cột | Kiểu dữ liệu | Ràng buộc |
|---|---|---|
| id | INT | PK, AUTO_INCREMENT |
| method_code | VARCHAR(30) | UNIQUE |
| method_name | VARCHAR(100) | NOT NULL |
| description | TEXT | NULL |
| status | ENUM | active, inactive |

Dữ liệu mẫu:

| ID | Method Code | Tên phương thức |
|---|---|---|
| 1 | CASH | Tiền mặt tại quầy |
| 2 | BANK_TRANSFER | Chuyển khoản ngân hàng |

Không tích hợp giao dịch ngân hàng thực tế trong phạm vi này.

## 7. Quan hệ cơ sở dữ liệu

```text
users (1) -------- (N) bookings

court_types (1) -- (N) courts

court_types (1) -- (N) court_prices

courts (1) ------- (N) bookings

promotions (1) --- (N) bookings

payment_methods (1) -- (N) bookings

bookings (1) ----- (N) booking_services

services (1) ----- (N) booking_services
```

Quy định:

- Một khách hàng có nhiều đơn đặt sân.
- Một sân có nhiều đơn đặt ở các khung giờ khác nhau.
- Một loại sân có nhiều sân.
- Một loại sân có nhiều quy tắc giá.
- Một đơn đặt sân chỉ chứa một sân.
- Một đơn đặt sân có nhiều dịch vụ.
- Một đơn đặt sân có tối đa một mã khuyến mãi.
- Một đơn đặt sân có một phương thức thanh toán.

## 8. Yêu cầu triển khai SQL

Tạo hoặc tái sử dụng thư mục:

```text
database/
├── migrations/
│   └── booking.sql
└── seeds/
    └── booking_seed.sql
```

Yêu cầu:

- Viết SQL tương thích phiên bản MySQL/MariaDB đang sử dụng.
- Kiểm tra schema thực tế trước khi viết migration.
- Sử dụng InnoDB.
- Sử dụng utf8mb4.
- Khai báo đầy đủ Primary Key.
- Khai báo đầy đủ Foreign Key.
- Tạo các ràng buộc UNIQUE cần thiết.
- Tạo index phục vụ truy vấn lịch sân.
- Tạo index cho user_id và created_at.
- Tạo composite index phù hợp cho court_id, booking_date, booking_status, start_time và end_time.
- Kiểm tra số tiền không âm.
- Kiểm tra số lượng dịch vụ hợp lệ.
- Kiểm tra start_time nhỏ hơn end_time.
- Bảo toàn lịch sử đơn đặt sân.
- Không xóa dây chuyền dữ liệu lịch sử khi xóa danh mục.
- Tách migration và dữ liệu mẫu.
- Migration phải có thể kiểm tra và áp dụng an toàn.
- Seed không được tạo dữ liệu trùng lặp.

Không sử dụng:

- DROP DATABASE.
- TRUNCATE bảng hiện có.
- Xóa dữ liệu người dùng.
- Xóa đơn đặt sân hiện có.
- Ghi đè toàn bộ database.

Sao lưu database trước khi thực hiện thay đổi cấu trúc.

Nếu có quyền truy cập MySQL cục bộ, thực hiện migration an toàn trên database badminton_management.

Nếu không thể kết nối database, tạo đầy đủ file SQL và báo cáo lỗi kết nối. Không báo cáo đã tạo bảng nếu chưa thực hiện thành công.

---

# PHẦN II. NGHIỆP VỤ ĐẶT SÂN TRỰC TUYẾN

## 9. Quy trình tổng thể

```text
Khách hàng truy cập website
          |
          v
Kiểm tra đăng nhập
          |
          v
Bước 1: Chọn sân
          |
          v
Bước 2: Chọn ngày
          |
          v
Bước 3: Chọn khung giờ
          |
          v
Kiểm tra lịch trống
          |
          v
Bước 4: Chọn dịch vụ
          |
          v
Bước 5: Kiểm tra thông tin
          |
          v
Áp dụng mã khuyến mãi
          |
          v
Bước 6: Chọn thanh toán
          |
          v
Bước 7: Xác nhận đặt sân
          |
          v
Backend kiểm tra toàn bộ dữ liệu
          |
          v
Lưu đơn vào MySQL
          |
          v
Hiển thị đặt sân thành công
```

## 10. Bước 1 – Chọn sân

Giao diện hiện tại:

- Tiêu đề: Chọn không gian của bạn.
- Danh sách sân dạng Card.
- Hình ảnh sân.
- Tên sân.
- Loại sân.
- Giá thuê từ.
- Nút Tiếp tục.

Yêu cầu:

- Lấy danh sách sân từ API.
- Hiển thị đúng hình ảnh sân hiện có.
- Hiển thị đúng loại sân.
- Hiển thị giá thấp nhất từ bảng giá đang hoạt động.
- Chỉ cho phép chọn sân đang hoạt động.
- Không cho phép chọn sân đang bảo trì hoặc ngừng hoạt động.
- Mỗi đơn chỉ được chọn một sân.
- Làm nổi bật sân đang được chọn.
- Cập nhật thông tin sân vào khung Buổi chơi của bạn.
- Không cho phép tiếp tục nếu chưa chọn sân.

Khi thay đổi sân:

- Kiểm tra lại ngày và khung giờ.
- Tải lại lịch trống.
- Tính lại tiền thuê sân.
- Kiểm tra lại dịch vụ.
- Kiểm tra lại khuyến mãi.
- Không giữ dữ liệu không còn hợp lệ.

## 11. Bước 2 – Chọn ngày

Giao diện hiện tại:

- Tiêu đề: Hẹn nhau ngày nào?
- Date Picker.
- Nút Hôm nay.
- Nút Ngày mai.
- Nút ngày kế tiếp.
- Nút Quay lại.
- Nút Tiếp tục.

Yêu cầu:

- Không cho phép chọn ngày trong quá khứ.
- Sử dụng múi giờ Asia/Ho_Chi_Minh.
- Các nút chọn ngày nhanh phải được tính động.
- Không hardcode ngày tháng trong giao diện.
- Hiển thị ngày theo định dạng dd/MM/yyyy.
- Gửi dữ liệu đến Backend theo định dạng yyyy-MM-dd.
- Kiểm tra ngày hợp lệ tại Backend.
- Tải lịch trống tương ứng với sân và ngày đã chọn.
- Kiểm tra lại khung giờ cũ khi thay đổi ngày.
- Không cho phép tiếp tục nếu ngày không hợp lệ.

Nếu ngày được chọn không còn khung giờ trống, hiển thị thông báo và cho phép khách hàng chọn ngày hoặc sân khác.

## 12. Bước 3 – Chọn khung giờ

Giao diện hiện tại:

- Tiêu đề: Chọn giờ ra sân.
- Dropdown giờ bắt đầu.
- Dropdown giờ kết thúc.
- Danh sách lịch trống theo giờ.
- Nút Quay lại.
- Nút Tiếp tục.

Giờ hoạt động tham khảo:

- Mở cửa: 06:00.
- Đóng cửa: 23:00.
- Thời gian đặt tối thiểu: 1 giờ.
- Đơn vị lựa chọn: 1 giờ.

Ưu tiên cấu hình giờ hoạt động hiện có.

Yêu cầu:

- Giờ kết thúc phải lớn hơn giờ bắt đầu.
- Thời gian đặt tối thiểu 1 giờ.
- Không đặt ngoài giờ hoạt động.
- Không đặt khung giờ đã qua.
- Không đặt trùng lịch.
- Cho phép đặt nhiều giờ liên tiếp.
- Toàn bộ khung giờ được chọn phải còn trống.
- Không cho phép chọn khoảng thời gian chứa khung giờ đã đặt.
- Khung giờ còn trống hiển thị màu xanh.
- Khung giờ đã đặt hoặc không khả dụng hiển thị màu xám, gạch ngang.
- Khung giờ đang chọn phải được làm nổi bật.
- Cập nhật giá thuê theo thời gian thực.
- Giờ kết thúc phải có thể chọn đến giờ đóng cửa.

Ví dụ:

- 06:00 – 07:00: Hợp lệ nếu còn trống.
- 18:00 – 20:00: Hợp lệ nếu cả hai giờ còn trống.
- 22:00 – 23:00: Hợp lệ nếu còn trống.
- 22:00 – 00:00: Không hợp lệ.

## 13. Nghiệp vụ kiểm tra trùng lịch

Một đơn đặt sân bị trùng khi:

- Cùng sân.
- Cùng ngày.
- Đơn hiện tại đang giữ khung giờ.
- Giờ bắt đầu mới nhỏ hơn giờ kết thúc hiện tại.
- Giờ kết thúc mới lớn hơn giờ bắt đầu hiện tại.

Công thức:

```javascript
newStart < existingEnd && newEnd > existingStart
```

Câu truy vấn SQL tham khảo:

```sql
SELECT id
FROM bookings
WHERE court_id = :court_id
  AND booking_date = :booking_date
  AND booking_status IN (
      'pending',
      'confirmed',
      'in_use',
      'completed'
  )
  AND start_time < :new_end_time
  AND end_time > :new_start_time;
```

Nếu truy vấn trả về dữ liệu thì khung giờ không khả dụng.

Đơn cancelled không chiếm giữ khung giờ.

Ví dụ sân 02 đã được đặt từ 18:00 đến 20:00:

| Khung giờ mới | Kết quả |
|---|---|
| 17:00 – 18:00 | Hợp lệ |
| 18:00 – 19:00 | Trùng |
| 19:00 – 20:00 | Trùng |
| 19:00 – 21:00 | Trùng |
| 17:00 – 21:00 | Trùng |
| 20:00 – 21:00 | Hợp lệ |

Phải kiểm tra trùng lịch tại Backend.

Không chỉ dựa vào màu sắc hoặc trạng thái khung giờ trên Frontend.

Khi tạo đơn, phải kiểm tra lại lịch trong Database Transaction.

Sử dụng SELECT FOR UPDATE để khóa bản ghi sân trước khi kiểm tra và tạo đơn.

Mọi luồng tạo đơn cho cùng sân phải sử dụng cơ chế khóa thống nhất.

Đảm bảo hai khách hàng gửi yêu cầu đồng thời không thể cùng đặt thành công một sân tại cùng khung giờ.

## 14. Bước 4 – Chọn dịch vụ

Giao diện hiện tại:

- Tiêu đề: Thêm một chút tiện nghi.
- Danh sách dịch vụ.
- Tên dịch vụ.
- Đơn giá.
- Số lượng khả dụng.
- Ô nhập số lượng.

Danh sách dịch vụ tham khảo:

- Cho thuê vợt.
- Cầu lông.
- Nước suối.
- Nước thể thao.
- Cho thuê giày.
- Khăn lạnh.

Yêu cầu:

- Lấy danh sách dịch vụ từ API.
- Chỉ hiển thị dịch vụ đang hoạt động.
- Dịch vụ là tùy chọn.
- Số lượng mặc định bằng 0.
- Chỉ chấp nhận số nguyên không âm.
- Không cho phép vượt quá số lượng khả dụng.
- Không chấp nhận số âm, số thập phân hoặc dữ liệu không hợp lệ.
- Tự động tính tiền dịch vụ.
- Cập nhật tổng tiền tạm tính.
- Giữ dữ liệu hợp lệ khi quay lại bước trước.

### 14.1. Dịch vụ cho thuê

Ví dụ:

- Vợt cầu lông.
- Giày cầu lông.

Số lượng khả dụng được xác định dựa trên tổng số lượng dụng cụ và số lượng đã được giữ bởi các đơn đặt có thời gian sử dụng trùng nhau.

Không coi dụng cụ cho thuê là sản phẩm bị tiêu hao vĩnh viễn.

### 14.2. Sản phẩm tiêu hao

Ví dụ:

- Cầu lông.
- Nước suối.
- Nước thể thao.
- Khăn lạnh.

Số lượng khả dụng được xác định dựa trên tồn kho và số lượng đang được giữ cho các đơn chưa sử dụng.

Không trừ tồn kho khi khách hàng chỉ nhập số lượng.

Khi xác nhận đặt sân:

- Kiểm tra lại số lượng khả dụng.
- Khóa bản ghi dịch vụ cần thiết.
- Lưu chi tiết vào booking_services.
- Ghi nhận giữ hàng theo cơ chế dữ liệu hiện có.

Không trừ kho hai lần.

Nếu chưa có nghiệp vụ xuất kho, sử dụng booking_services để xác định số lượng đang được giữ, đồng thời ghi rõ quy ước tồn kho trong tài liệu.

Đơn đã hủy không tiếp tục giữ dịch vụ.

Chưa triển khai nghiệp vụ nhập kho, xuất kho và trả dụng cụ hoàn chỉnh trong phạm vi này.

## 15. Bước 5 – Kiểm tra thông tin

Giao diện hiện tại:

- Tiêu đề: Kiểm tra buổi chơi của bạn.
- Thông tin người đặt.
- Điện thoại.
- Sân cầu lông.
- Ngày chơi.
- Khung giờ.
- Dịch vụ đi kèm.
- Ô nhập mã khuyến mãi.
- Ô nhập ghi chú.

Yêu cầu:

- Lấy thông tin người đặt từ tài khoản đang đăng nhập.
- Không hardcode tên và số điện thoại.
- Hiển thị chính xác thông tin đã chọn.
- Hiển thị danh sách dịch vụ và số lượng.
- Nếu không chọn dịch vụ, hiển thị Không chọn dịch vụ.
- Cho phép nhập mã khuyến mãi.
- Cho phép áp dụng hoặc gỡ mã khuyến mãi.
- Cho phép nhập ghi chú.
- Kiểm tra độ dài ghi chú tại Backend.
- Hiển thị tiền thuê sân, tiền dịch vụ, giảm giá và tổng tiền.

Nếu chưa chọn phương thức thanh toán, không hiển thị phương thức mặc định gây hiểu nhầm.

## 16. Nghiệp vụ khuyến mãi

Mỗi đơn đặt sân được sử dụng tối đa một mã khuyến mãi.

Backend phải kiểm tra:

- Mã có tồn tại không.
- Mã đang hoạt động không.
- Mã đã đến thời gian áp dụng chưa.
- Mã đã hết hạn chưa.
- Mã còn lượt sử dụng không.
- Đơn đặt có đạt giá trị tối thiểu không.
- Mã có đáp ứng các điều kiện hiện có không.

### 16.1. Giảm giá theo phần trăm

```text
discount_amount = court_fee × discount_value / 100
```

Ví dụ CHAO10:

- Tiền sân: 120.000 đ.
- Giảm giá: 10%.
- Tiền giảm: 12.000 đ.

### 16.2. Giảm giá cố định

```text
discount_amount = discount_value
```

Nếu có max_discount, áp dụng giới hạn theo cấu hình.

Tiền giảm không được lớn hơn tiền thuê sân.

Giảm giá phần trăm chỉ áp dụng trên tiền thuê sân, không áp dụng trên tiền dịch vụ, trừ khi cấu hình nghiệp vụ hiện có quy định khác.

### 16.3. Quy định sử dụng mã

- Không tăng used_count khi khách hàng chỉ kiểm tra mã.
- Chỉ ghi nhận lượt sử dụng khi tạo đơn thành công.
- Kiểm tra lại mã khi thay đổi sân, ngày hoặc giờ.
- Kiểm tra lại mã trước khi xác nhận.
- Khóa bản ghi khuyến mãi trong transaction.
- Không cho phép vượt quá usage_limit.
- Nếu mã không hợp lệ, hiển thị thông báo cụ thể.
- Không tự động bỏ mã hoặc thay đổi tổng tiền khi khách hàng xác nhận mà không thông báo.

## 17. Bước 6 – Chọn phương thức thanh toán

Giao diện hiện tại:

- Tiêu đề: Chọn cách thanh toán.
- Tiền mặt tại quầy.
- Chuyển khoản ngân hàng.
- Nút Quay lại.
- Nút Tiếp tục.

Lấy phương thức thanh toán từ database thông qua API.

### 17.1. Tiền mặt tại quầy

- Khách hàng thanh toán tại cơ sở.
- Nhân viên ghi nhận sau khi thu tiền.
- Không tạo giao dịch thanh toán trong bước đặt sân.
- Không chuyển payment_status thành paid.

### 17.2. Chuyển khoản ngân hàng

- Hiển thị thông tin chuyển khoản mô phỏng.
- Chỉ hiển thị thông tin khi khách hàng chọn chuyển khoản.
- Không thực hiện chuyển tiền thật.
- Không tích hợp cổng thanh toán.
- Không tự động xác nhận đã thanh toán.

### 17.3. Quy định chung

- Phải chọn một phương thức thanh toán hợp lệ.
- Chỉ cho phép chọn phương thức đang hoạt động.
- Lưu payment_method_id vào bookings.
- payment_status mặc định là unpaid.
- Chọn phương thức thanh toán không đồng nghĩa với đã thanh toán.

## 18. Bước 7 – Xác nhận đặt sân

Giao diện hiện tại:

- Tiêu đề: Sẵn sàng cho trận cầu hay?
- Thông tin người đặt.
- Điện thoại.
- Sân cầu lông.
- Ngày chơi.
- Khung giờ.
- Phương thức thanh toán.
- Dịch vụ đi kèm.
- Chính sách đặt sân.
- Checkbox đồng ý.
- Nút Xác nhận đặt sân.

Hiển thị chính sách:

- Mỗi lượt đặt tối thiểu 1 giờ.
- Vui lòng đến trước 10 phút để nhận sân.
- Hủy miễn phí trước giờ chơi ít nhất 2 giờ đối với đơn chưa thanh toán.

Khách hàng phải tích chọn:

“Tôi đồng ý với thông tin và chính sách đặt sân.”

Không cho phép xác nhận nếu chưa đồng ý.

### 18.1. Quy trình xử lý khi xác nhận

1. Kiểm tra trạng thái dữ liệu Frontend.
2. Vô hiệu hóa nút xác nhận trong lúc xử lý.
3. Gửi yêu cầu tạo đơn đến Backend API.
4. Kiểm tra phiên đăng nhập.
5. Kiểm tra quyền Customer.
6. Kiểm tra request_token.
7. Bắt đầu Database Transaction.
8. Khóa bản ghi sân.
9. Kiểm tra trạng thái sân.
10. Kiểm tra ngày đặt.
11. Kiểm tra khung giờ.
12. Kiểm tra trùng lịch.
13. Kiểm tra bảng giá.
14. Khóa và kiểm tra dịch vụ.
15. Khóa và kiểm tra mã khuyến mãi.
16. Kiểm tra phương thức thanh toán.
17. Kiểm tra đồng ý chính sách.
18. Tính lại toàn bộ số tiền tại Backend.
19. So sánh giá thực tế với giá khách hàng đã xác nhận.
20. Tạo mã đặt sân duy nhất.
21. INSERT dữ liệu vào bookings.
22. INSERT dữ liệu vào booking_services.
23. Ghi nhận lượt sử dụng khuyến mãi.
24. Commit Transaction.
25. Trả về kết quả JSON.
26. Hiển thị trang đặt sân thành công.

Nếu xảy ra lỗi:

- Rollback toàn bộ transaction.
- Không tạo đơn thiếu dữ liệu.
- Không giữ dịch vụ hoặc tăng lượt khuyến mãi khi tạo đơn thất bại.
- Hiển thị thông báo lỗi.
- Cho phép khách hàng thử lại hoặc thay đổi lựa chọn.

Nếu giá thay đổi, trả về giá mới và yêu cầu khách hàng xác nhận lại.

---

## 19. Nghiệp vụ tính tiền

### 19.1. Tiền thuê sân

Tính giá theo từng khung giờ.

```text
court_fee = Tổng tiền của từng khung giờ
```

Ví dụ:

- 16:00 – 17:00: 80.000 đ.
- 17:00 – 18:00: 120.000 đ.

Tổng tiền thuê sân: 200.000 đ.

Không lấy một đơn giá nhân toàn bộ thời gian nếu đơn đặt đi qua nhiều khung giá khác nhau.

### 19.2. Tiền dịch vụ

```text
subtotal = quantity × unit_price

service_fee = Tổng subtotal của tất cả dịch vụ
```

### 19.3. Tiền giảm giá

```text
discount_amount = Số tiền giảm theo chương trình khuyến mãi
```

### 19.4. Tổng tiền

```text
total_amount = court_fee + service_fee - discount_amount
```

Ví dụ:

| Khoản tiền | Thành tiền |
|---|---|
| Thuê sân 02 từ 18:00 – 19:00 | 120.000 đ |
| Thuê 2 vợt | 60.000 đ |
| 2 chai nước suối | 20.000 đ |
| Giảm giá CHAO10 | -12.000 đ |
| Tổng thanh toán | 188.000 đ |

Yêu cầu:

- Backend là nguồn xác định giá cuối cùng.
- Không tin tưởng giá tiền do Frontend gửi lên.
- Không cho phép tổng tiền âm.
- Sử dụng DECIMAL trong MySQL.
- Thực hiện phép tính tiền theo quy tắc chính xác, tránh sai số số thực.
- Thống nhất làm tròn đến đơn vị VNĐ.
- Lưu số tiền tại thời điểm tạo đơn.

## 20. Khung thông tin Buổi chơi của bạn

Giữ nguyên khung thông tin bên phải giao diện.

Hiển thị:

- Hình ảnh sân.
- Tên sân.
- Ngày chơi.
- Khung giờ.
- Loại sân.
- Tiền thuê sân.
- Tiền dịch vụ.
- Giảm giá.
- Tổng tạm tính.

Khi khách hàng thay đổi sân, ngày, giờ, dịch vụ hoặc khuyến mãi, phải cập nhật dữ liệu tương ứng.

Không hiển thị dữ liệu mặc định gây hiểu nhầm khi khách hàng chưa lựa chọn.

Không hiển thị -0 đ khi không có giảm giá.

---

# PHẦN III. XÂY DỰNG BACKEND PHP VÀ API

## 21. Cấu trúc thư mục Backend

Cấu trúc đề xuất:

```text
badminton-management/
├── AGENTS.md
├── docs/
│   └── BOOKING_REQUIREMENTS.md
├── backend/
│   ├── config/
│   │   └── database.php
│   ├── api/
│   │   ├── auth/
│   │   │   └── me.php
│   │   ├── courts/
│   │   │   ├── list.php
│   │   │   ├── detail.php
│   │   │   └── availability.php
│   │   ├── services/
│   │   │   └── list.php
│   │   ├── promotions/
│   │   │   └── validate.php
│   │   ├── payment-methods/
│   │   │   └── list.php
│   │   └── bookings/
│   │       ├── calculate.php
│   │       ├── create.php
│   │       ├── detail.php
│   │       └── history.php
│   ├── services/
│   │   ├── BookingService.php
│   │   ├── PricingService.php
│   │   ├── AvailabilityService.php
│   │   ├── PromotionService.php
│   │   └── InventoryService.php
│   ├── middleware/
│   │   └── auth.php
│   └── utils/
│       ├── response.php
│       └── validation.php
├── database/
│   ├── migrations/
│   │   └── booking.sql
│   └── seeds/
│       └── booking_seed.sql
└── postman/
    ├── SmashClub_Booking_API.postman_collection.json
    └── SmashClub_Local.postman_environment.json
```

Đây là cấu trúc tham khảo.

Ưu tiên cấu trúc thư mục hiện tại của dự án. Không tạo kiến trúc trùng lặp.

Tách riêng:

- API Controller.
- Business Logic.
- Database Connection.
- Authentication.
- Validation.
- JSON Response.

Không dồn toàn bộ nghiệp vụ vào một file PHP.

## 22. Kết nối cơ sở dữ liệu

Tạo hoặc tái sử dụng file database.php.

Yêu cầu:

- Kết nối bằng PDO.
- Host localhost hoặc 127.0.0.1.
- Port 3307.
- Database badminton_management.
- Charset utf8mb4.
- PDO ERRMODE_EXCEPTION.
- Prepared Statement.
- Sử dụng thông tin tài khoản MySQL thực tế trong cấu hình cục bộ.
- Không tự giả định mật khẩu MySQL.
- Không hardcode thông tin nhạy cảm vào mã nguồn công khai.
- Không trả lỗi kết nối chi tiết về Frontend.

Tất cả API sử dụng chung một cấu hình kết nối database.

Không tạo kết nối riêng lặp lại trong từng file API.

## 23. Danh sách API bắt buộc

Base URL tham khảo:

```text
http://localhost:9000/badminton-management/backend/api
```

| STT | Method | Endpoint | Chức năng |
|---|---|---|---|
| 1 | GET | /auth/me.php | Thông tin người đăng nhập |
| 2 | GET | /courts/list.php | Danh sách sân |
| 3 | GET | /courts/detail.php | Chi tiết sân |
| 4 | GET | /courts/availability.php | Lịch trống và giá |
| 5 | GET | /services/list.php | Dịch vụ khả dụng |
| 6 | POST | /promotions/validate.php | Kiểm tra mã khuyến mãi |
| 7 | GET | /payment-methods/list.php | Phương thức thanh toán |
| 8 | POST | /bookings/calculate.php | Tính tổng tiền |
| 9 | POST | /bookings/create.php | Tạo đơn đặt sân |
| 10 | GET | /bookings/detail.php | Chi tiết đơn đặt |
| 11 | GET | /bookings/history.php | Lịch sử đặt sân |

Nếu dự án đã có REST Router, sử dụng router hiện có thay vì tạo thêm hệ thống endpoint trùng lặp.

Không bắt buộc cấu hình Apache URL Rewrite nếu sử dụng API PHP trực tiếp.

## 24. Chuẩn phản hồi API

Tất cả API trả về JSON với Content-Type application/json.

Phản hồi thành công:

```json
{
  "success": true,
  "message": "Thành công",
  "data": {}
}
```

Phản hồi thất bại:

```json
{
  "success": false,
  "message": "Dữ liệu không hợp lệ",
  "error_code": "VALIDATION_ERROR",
  "errors": {}
}
```

HTTP Status Code:

| Status Code | Ý nghĩa |
|---|---|
| 200 | Thành công |
| 201 | Tạo dữ liệu thành công |
| 400 | Request không hợp lệ |
| 401 | Chưa đăng nhập |
| 403 | Không có quyền |
| 404 | Không tìm thấy dữ liệu |
| 405 | Sai HTTP Method |
| 409 | Xung đột dữ liệu |
| 422 | Vi phạm nghiệp vụ |
| 500 | Lỗi hệ thống |

Không trả về HTML, PHP Warning, SQL Error hoặc thông tin kết nối database trong JSON Response.

## 25. API thông tin người đăng nhập

Method: GET.

Endpoint:

```text
/auth/me.php
```

Yêu cầu:

- Kiểm tra phiên đăng nhập Backend.
- Lấy thông tin người dùng từ database.
- Không lấy danh tính từ LocalStorage làm căn cứ xác thực.
- Không trả về password_hash.

Response mẫu:

```json
{
  "success": true,
  "data": {
    "id": 1,
    "full_name": "Nguyễn Minh Anh",
    "phone": "0900000001",
    "role": "customer"
  }
}
```

Nếu chưa đăng nhập, trả về HTTP 401.

Nếu cơ chế đăng nhập hiện tại chỉ là Mock Data, triển khai hoặc kết nối cơ chế xác thực Backend tối thiểu cần thiết.

Không tạo cơ chế đăng nhập giả để bỏ qua xác thực.

## 26. API lấy danh sách sân

Method: GET.

Endpoint:

```text
/courts/list.php
```

Yêu cầu:

- Truy vấn courts.
- Kết hợp court_types.
- Lấy giá thấp nhất từ court_prices.
- Trả về hình ảnh, tên sân, loại sân, giá thuê và trạng thái.

Response mẫu:

```json
{
  "success": true,
  "data": [
    {
      "id": 2,
      "court_code": "COURT02",
      "court_name": "Sân 02",
      "court_type": "Tiêu chuẩn",
      "image_url": "assets/images/court-02.png",
      "min_price": 80000,
      "status": "active"
    }
  ]
}
```

Đường dẫn ảnh chỉ là ví dụ. Phải sử dụng ảnh thực tế của dự án.

## 27. API chi tiết sân

Method: GET.

Endpoint:

```text
/courts/detail.php?id=2
```

Yêu cầu:

- Kiểm tra ID hợp lệ.
- Kiểm tra sân tồn tại.
- Trả về thông tin chi tiết sân.
- Trả về loại sân, trạng thái và giá thuê.
- Không tìm thấy sân thì trả về HTTP 404.

## 28. API kiểm tra lịch trống

Method: GET.

Endpoint:

```text
/courts/availability.php?court_id=2&date=2026-12-03
```

Input:

- court_id.
- date.

Backend phải:

- Kiểm tra sân tồn tại.
- Kiểm tra sân đang hoạt động.
- Kiểm tra ngày hợp lệ.
- Lấy cấu hình giờ hoạt động.
- Truy vấn các đơn đặt sân.
- Xác định khung giờ trống.
- Xác định khung giờ đã đặt.
- Xác định khung giờ đã qua.
- Lấy đơn giá tương ứng từng giờ.

Response mẫu:

```json
{
  "success": true,
  "data": {
    "court_id": 2,
    "date": "2026-12-03",
    "opening_time": "06:00",
    "closing_time": "23:00",
    "slots": [
      {
        "start_time": "06:00",
        "end_time": "07:00",
        "price": 80000,
        "available": true,
        "status": "available"
      },
      {
        "start_time": "07:00",
        "end_time": "08:00",
        "price": 80000,
        "available": false,
        "status": "booked"
      }
    ]
  }
}
```

Các trạng thái khung giờ có thể gồm:

- available.
- booked.
- past.
- unavailable.

Không trả thông tin cá nhân của khách hàng đã đặt sân.

## 29. API danh sách dịch vụ

Method: GET.

Endpoint:

```text
/services/list.php
```

Cho phép truyền tham số:

```text
/services/list.php?court_id=2&date=2026-12-03&start_time=18:00&end_time=19:00
```

Yêu cầu:

- Lấy dịch vụ đang hoạt động.
- Lấy đơn giá từ database.
- Tính số lượng khả dụng.
- Kiểm tra số lượng dụng cụ đã được giữ trong cùng khung giờ.
- Kiểm tra sản phẩm tiêu hao đang được giữ.

Response mẫu:

```json
{
  "success": true,
  "data": [
    {
      "id": 1,
      "service_name": "Cho thuê vợt",
      "service_type": "rental",
      "unit": "vợt",
      "price": 30000,
      "available_quantity": 30,
      "status": "active"
    },
    {
      "id": 3,
      "service_name": "Nước suối",
      "service_type": "product",
      "unit": "chai",
      "price": 10000,
      "available_quantity": 164,
      "status": "active"
    }
  ]
}
```

## 30. API kiểm tra mã khuyến mãi

Method: POST.

Endpoint:

```text
/promotions/validate.php
```

Request:

```json
{
  "promotion_code": "CHAO10",
  "court_id": 2,
  "booking_date": "2026-12-03",
  "start_time": "18:00",
  "end_time": "19:00",
  "services": []
}
```

Backend phải tự tính tiền sân và các giá trị cần thiết để kiểm tra điều kiện khuyến mãi.

Response thành công:

```json
{
  "success": true,
  "message": "Áp dụng mã khuyến mãi thành công",
  "data": {
    "promotion_code": "CHAO10",
    "discount_type": "percentage",
    "discount_value": 10,
    "discount_amount": 12000
  }
}
```

Response thất bại:

```json
{
  "success": false,
  "message": "Mã khuyến mãi đã hết hạn",
  "error_code": "PROMOTION_EXPIRED"
}
```

Không cập nhật used_count khi gọi API này.

## 31. API phương thức thanh toán

Method: GET.

Endpoint:

```text
/payment-methods/list.php
```

Response mẫu:

```json
{
  "success": true,
  "data": [
    {
      "id": 1,
      "method_code": "CASH",
      "method_name": "Tiền mặt tại quầy"
    },
    {
      "id": 2,
      "method_code": "BANK_TRANSFER",
      "method_name": "Chuyển khoản ngân hàng"
    }
  ]
}
```

Chỉ trả về phương thức đang hoạt động.

Không thực hiện giao dịch thanh toán.

## 32. API tính tổng tiền

Method: POST.

Endpoint:

```text
/bookings/calculate.php
```

Request mẫu:

```json
{
  "court_id": 2,
  "booking_date": "2026-12-03",
  "start_time": "18:00",
  "end_time": "19:00",
  "services": [
    {
      "service_id": 1,
      "quantity": 2
    },
    {
      "service_id": 3,
      "quantity": 2
    }
  ],
  "promotion_code": "CHAO10"
}
```

Backend phải:

- Kiểm tra sân.
- Kiểm tra ngày và giờ.
- Kiểm tra lịch trống.
- Lấy bảng giá.
- Tính tiền thuê từng giờ.
- Kiểm tra dịch vụ.
- Tính tiền dịch vụ.
- Kiểm tra khuyến mãi.
- Tính tổng tiền.

Response mẫu:

```json
{
  "success": true,
  "data": {
    "court_fee": 120000,
    "service_fee": 80000,
    "discount_amount": 12000,
    "total_amount": 188000,
    "price_details": [
      {
        "start_time": "18:00",
        "end_time": "19:00",
        "price": 120000
      }
    ],
    "service_details": [
      {
        "service_id": 1,
        "quantity": 2,
        "unit_price": 30000,
        "subtotal": 60000
      },
      {
        "service_id": 3,
        "quantity": 2,
        "unit_price": 10000,
        "subtotal": 20000
      }
    ]
  }
}
```

API này chỉ tính giá và kiểm tra dữ liệu.

Không tạo đơn.

Không giữ sân.

Không giữ dịch vụ.

Không tăng lượt sử dụng khuyến mãi.

## 33. API tạo đơn đặt sân

Method: POST.

Endpoint:

```text
/bookings/create.php
```

Đây là API quan trọng nhất.

Request mẫu:

```json
{
  "court_id": 2,
  "booking_date": "2026-12-03",
  "start_time": "18:00",
  "end_time": "19:00",
  "services": [
    {
      "service_id": 1,
      "quantity": 2
    },
    {
      "service_id": 3,
      "quantity": 2
    }
  ],
  "promotion_code": "CHAO10",
  "payment_method_id": 1,
  "note": "Cần hỗ trợ thuê vợt",
  "agreed_policy": true,
  "expected_total": 188000,
  "request_token": "unique-request-token"
}
```

Không tin tưởng các giá trị sau nếu Frontend gửi lên:

- user_id.
- customer_name.
- booking_status.
- payment_status.
- court_fee.
- service_fee.
- discount_amount.
- total_amount.
- unit_price.

Backend phải tự xác định.

### 33.1. Chống tạo đơn trùng lặp

Frontend tạo request_token duy nhất cho một lần xác nhận.

Có thể sử dụng crypto.randomUUID() nếu môi trường hỗ trợ.

Backend kiểm tra request_token theo user_id.

Nếu token đã được sử dụng với cùng nội dung yêu cầu:

- Trả về đơn đã tạo.
- Không tạo đơn mới.
- Không tăng lượt khuyến mãi.
- Không giữ thêm dịch vụ.

Nếu token đã được sử dụng với nội dung khác:

- Trả về HTTP 409.
- error_code = IDEMPOTENCY_CONFLICT.

Khi mất kết nối và chưa biết đơn đã được tạo hay chưa, Frontend phải sử dụng lại token cũ để thử lại.

Khi khách hàng thay đổi nội dung đặt sân và xác nhận một yêu cầu mới, sử dụng token mới.

### 33.2. Database Transaction

Sử dụng PDO Transaction.

```text
BEGIN TRANSACTION

Kiểm tra idempotency
Khóa sân
Kiểm tra lịch trống
Khóa dịch vụ
Kiểm tra số lượng
Khóa khuyến mãi
Kiểm tra lượt sử dụng
Tính lại giá
Kiểm tra giá đã xác nhận
Tạo booking
Tạo booking_services
Ghi nhận khuyến mãi

COMMIT
```

Nếu bất kỳ thao tác nào thất bại:

```text
ROLLBACK
```

Yêu cầu kỹ thuật:

- Kiểm tra lịch bằng truy vấn nhất quán sau khi đã lấy khóa.
- Sử dụng locking read hoặc isolation level phù hợp.
- Khóa các dịch vụ theo thứ tự ID thống nhất.
- Xử lý lỗi UNIQUE khi hai yêu cầu cùng token được gửi đồng thời.
- Không dựa vào SELECT kiểm tra trước INSERT mà thiếu cơ chế khóa.
- Xử lý deadlock hoặc lock timeout phù hợp.
- Không thực hiện thao tác ngoài transaction làm thay đổi dữ liệu đặt sân.

### 33.3. Tạo mã đặt sân

Mã đặt sân phải duy nhất.

Ví dụ:

```text
BK202612030001
```

Không sử dụng COUNT(*) + 1 làm phương pháp duy nhất để sinh mã.

Phải có ràng buộc UNIQUE trong database và cơ chế xử lý xung đột.

### 33.4. Response thành công

HTTP 201:

```json
{
  "success": true,
  "message": "Đặt sân thành công",
  "data": {
    "booking_id": 101,
    "booking_code": "BK202612030001",
    "court_name": "Sân 02",
    "booking_date": "2026-12-03",
    "start_time": "18:00",
    "end_time": "19:00",
    "booking_status": "pending",
    "payment_status": "unpaid",
    "court_fee": 120000,
    "service_fee": 80000,
    "discount_amount": 12000,
    "total_amount": 188000
  }
}
```

### 33.5. Response trùng lịch

HTTP 409:

```json
{
  "success": false,
  "message": "Khung giờ này đã được đặt. Vui lòng chọn khung giờ khác.",
  "error_code": "BOOKING_CONFLICT"
}
```

### 33.6. Response thay đổi giá

HTTP 409:

```json
{
  "success": false,
  "message": "Giá đặt sân đã thay đổi. Vui lòng kiểm tra và xác nhận lại.",
  "error_code": "PRICE_CHANGED",
  "data": {
    "expected_total": 188000,
    "current_total": 200000
  }
}
```

Không tạo đơn khi giá thay đổi mà khách hàng chưa xác nhận lại.

## 34. API chi tiết đơn đặt sân

Method: GET.

Endpoint:

```text
/bookings/detail.php?id=101
```

Yêu cầu:

- Kiểm tra đăng nhập.
- Kiểm tra quyền truy cập đơn.
- Lấy thông tin từ bookings.
- Lấy thông tin sân.
- Lấy chi tiết booking_services.
- Lấy phương thức thanh toán.
- Lấy thông tin khuyến mãi.
- Hiển thị đúng giá đã lưu tại thời điểm đặt.

Customer chỉ được xem đơn của chính mình.

Không cho phép thay đổi ID trên URL để xem thông tin đơn của khách hàng khác.

## 35. API lịch sử đặt sân

Method: GET.

Endpoint:

```text
/bookings/history.php?page=1&limit=10
```

Yêu cầu:

- Lấy user_id từ phiên đăng nhập.
- Chỉ truy vấn đơn của người dùng hiện tại.
- Sắp xếp theo thời gian tạo mới nhất.
- Hỗ trợ phân trang.
- Giới hạn số lượng bản ghi trả về.
- Hiển thị trạng thái đặt sân.
- Hiển thị trạng thái thanh toán.
- Hiển thị tổng tiền.
- Không trả dữ liệu người dùng khác.

Có thể hỗ trợ lọc theo trạng thái nếu giao diện hiện tại có chức năng tương ứng.

---

# PHẦN IV. KẾT NỐI FRONTEND VỚI BACKEND

## 36. JavaScript API Service

Tạo hoặc tái sử dụng file API Service dùng chung.

Ví dụ:

```text
assets/js/services/booking-api.js
```

Các hàm cần thiết:

```javascript
getCurrentUser()

getCourts()

getCourtDetail(courtId)

getCourtAvailability(courtId, date)

getServices(bookingContext)

validatePromotion(bookingData)

getPaymentMethods()

calculateBooking(bookingData)

createBooking(bookingData)

getBookingDetail(bookingId)

getBookingHistory(page, limit)
```

Yêu cầu:

- Sử dụng Fetch API.
- Sử dụng async/await.
- Xử lý JSON Response.
- Kiểm tra HTTP Status Code.
- Xử lý lỗi mạng.
- Xử lý lỗi nghiệp vụ.
- Gửi Session Cookie phù hợp.
- Gửi CSRF Token nếu hệ thống sử dụng Session Cookie.
- Sử dụng Base URL dùng chung.
- Không lặp lại cấu hình API trong từng trang.

Không hardcode localhost vào nhiều file JavaScript. Sử dụng cấu hình tập trung hoặc đường dẫn tương đối phù hợp với dự án.

## 37. Quản lý trạng thái đặt sân

Tạo một đối tượng trạng thái dùng chung cho quy trình đặt sân.

Ví dụ:

```javascript
const bookingState = {
    currentStep: 1,
    courtId: null,
    bookingDate: null,
    startTime: null,
    endTime: null,
    services: [],
    promotionCode: null,
    paymentMethodId: null,
    note: "",
    agreedPolicy: false,
    courtFee: 0,
    serviceFee: 0,
    discountAmount: 0,
    totalAmount: 0,
    requestToken: null
};
```

Yêu cầu:

- Quản lý dữ liệu tập trung.
- Giữ dữ liệu hợp lệ khi chuyển bước.
- Không cho phép bỏ qua bước chưa hoàn thành.
- Kiểm tra lại dữ liệu phụ thuộc khi thay đổi lựa chọn.
- Không tạo đơn từ trạng thái chưa hoàn chỉnh.
- Không lưu thông tin nhạy cảm không cần thiết vào LocalStorage.
- Xóa bản nháp sau khi tạo đơn thành công.

Khi gọi nhiều API liên tiếp do khách hàng thay đổi lựa chọn nhanh, phải tránh sử dụng response cũ để ghi đè dữ liệu mới.

## 38. Ánh xạ API với từng bước

| Bước | Chức năng | API |
|---|---|---|
| 1 | Chọn sân | courts/list.php |
| 2 | Chọn ngày | courts/availability.php |
| 3 | Chọn giờ | courts/availability.php, bookings/calculate.php |
| 4 | Chọn dịch vụ | services/list.php, bookings/calculate.php |
| 5 | Kiểm tra | auth/me.php, promotions/validate.php, bookings/calculate.php |
| 6 | Thanh toán | payment-methods/list.php |
| 7 | Xác nhận | bookings/create.php |
| Thành công | Chi tiết đơn | bookings/detail.php |
| Lịch sử | Danh sách đơn | bookings/history.php |

## 39. Yêu cầu giao diện

Giữ nguyên giao diện Smash Club hiện tại.

Không thiết kế lại toàn bộ website.

Giữ nguyên:

- Màu xanh chủ đạo.
- Typography.
- Card chọn sân.
- Thanh tiến trình 7 bước.
- Bố cục hai cột.
- Khung Buổi chơi của bạn.
- Nút Quay lại.
- Nút Tiếp tục.
- Nút Xác nhận đặt sân.
- Hình ảnh sân hiện có.
- Phong cách giao diện Customer.

Chỉ chỉnh sửa giao diện khi cần để hỗ trợ nghiệp vụ:

- Loading.
- Empty State.
- Error State.
- Disabled Button.
- Thông báo lỗi.
- Thông báo thành công.
- Hiển thị dữ liệu thực tế.
- Responsive.

Không sử dụng alert() tràn lan nếu dự án đã có Toast hoặc Modal dùng chung.

## 40. Xử lý lỗi Frontend

Các trường hợp cần xử lý:

- Không kết nối được Backend.
- API trả về lỗi.
- Phiên đăng nhập hết hạn.
- Sân không còn hoạt động.
- Khung giờ vừa được người khác đặt.
- Dịch vụ hết số lượng.
- Khuyến mãi hết hạn.
- Phương thức thanh toán không còn khả dụng.
- Giá thay đổi.
- Request bị gửi nhiều lần.
- Dữ liệu không hợp lệ.

Khi trùng lịch:

- Thông báo cho khách hàng.
- Tải lại lịch trống.
- Quay về bước chọn khung giờ.
- Giữ lại các thông tin khác nếu còn hợp lệ.

Khi dịch vụ không đủ:

- Thông báo dịch vụ bị ảnh hưởng.
- Tải lại số lượng khả dụng.
- Quay về bước chọn dịch vụ nếu cần.

Không tự động sử dụng Mock Data khi API thất bại.

Không hiển thị đặt sân thành công khi Backend chưa xác nhận tạo đơn thành công.

---

# PHẦN V. XÁC NHẬN VÀ LỊCH SỬ ĐẶT SÂN

## 41. Trang đặt sân thành công

Sau khi tạo đơn thành công, hiển thị trang hoặc Modal xác nhận.

Thông tin:

- Đặt sân thành công.
- Mã đặt sân.
- Tên khách hàng.
- Số điện thoại.
- Tên sân.
- Ngày chơi.
- Khung giờ.
- Dịch vụ đi kèm.
- Mã khuyến mãi.
- Tiền thuê sân.
- Tiền dịch vụ.
- Giảm giá.
- Tổng tiền.
- Phương thức thanh toán.
- Trạng thái đơn: Chờ xác nhận.
- Trạng thái thanh toán: Chưa thanh toán.

Cung cấp các nút:

- Xem chi tiết đơn đặt.
- Xem lịch sử đặt sân.
- Đặt sân khác.
- Về trang chủ.

Dữ liệu hiển thị phải lấy từ đơn đã lưu trong MySQL.

Khi tải lại trang xác nhận, vẫn có thể lấy thông tin đơn bằng API chi tiết.

Không tạo lại đơn khi người dùng refresh trang.

## 42. Lịch sử đặt sân

Nếu dự án đã có giao diện lịch sử đặt sân, kết nối giao diện đó với API thực tế.

Hiển thị:

- Mã đặt sân.
- Tên sân.
- Ngày chơi.
- Giờ bắt đầu.
- Giờ kết thúc.
- Tổng tiền.
- Phương thức thanh toán.
- Trạng thái đơn.
- Trạng thái thanh toán.
- Nút xem chi tiết.

Customer chỉ được xem đơn thuộc tài khoản của mình.

Không triển khai nghiệp vụ hủy đơn hoàn chỉnh nếu chưa có đặc tả riêng.

Chỉ chuẩn bị cấu trúc dữ liệu hỗ trợ trạng thái hủy và hiển thị chính sách đặt sân.

## 43. Đồng bộ dữ liệu đặt sân

MySQL là nguồn dữ liệu chính thức.

Sau khi Customer đặt sân:

- Đơn đặt phải tồn tại trong bookings.
- Chi tiết dịch vụ phải tồn tại trong booking_services.
- Lịch trống phải phản ánh đơn vừa được tạo.
- Customer khác không được đặt trùng khung giờ.
- Lịch sử đặt sân phải hiển thị đơn mới.

Nếu Admin và Staff đã có giao diện xem danh sách đơn đặt hoặc Timeline, chỉ kết nối phần đọc dữ liệu cần thiết với nguồn dữ liệu chung.

Không xây dựng lại toàn bộ phân hệ Admin và Staff.

Không cho phép các luồng tạo đơn Mock Data tiếp tục hoạt động như nguồn dữ liệu đặt sân độc lập gây xung đột với MySQL.

Nếu chưa thể đồng bộ các luồng đặt sân khác trong phạm vi hiện tại, phải báo cáo rõ giới hạn này.

---

# PHẦN VI. BẢO MẬT VÀ TOÀN VẸN DỮ LIỆU

## 44. Xác thực và phân quyền

- Sử dụng cơ chế đăng nhập Backend hiện có.
- Sử dụng PHP Session nếu phù hợp với kiến trúc.
- Kiểm tra tài khoản đang hoạt động.
- Kiểm tra quyền Customer khi tạo đơn.
- Không tin tưởng role từ Frontend.
- Không tin tưởng user_id từ Frontend.
- Không cho phép xem đơn của người khác.
- Không tạo tài khoản giả để bỏ qua xác thực.
- Không trả password_hash trong API.

## 45. Kiểm tra dữ liệu

Backend phải kiểm tra:

- HTTP Method.
- JSON Request hợp lệ.
- Kiểu dữ liệu.
- ID tồn tại.
- Ngày hợp lệ.
- Giờ hợp lệ.
- Số lượng dịch vụ hợp lệ.
- Độ dài ghi chú.
- Mã khuyến mãi.
- Phương thức thanh toán.
- Checkbox đồng ý chính sách.
- Request Token.

Không chỉ kiểm tra bằng JavaScript.

Không cho phép các giá trị âm, NaN, dữ liệu rỗng hoặc kiểu dữ liệu sai đi vào database.

## 46. Bảo mật Backend

- Sử dụng PDO Prepared Statement.
- Phòng chống SQL Injection.
- Escape dữ liệu khi hiển thị để phòng chống XSS.
- Bảo vệ CSRF cho các yêu cầu thay đổi dữ liệu sử dụng Session Cookie.
- Không cấu hình CORS tùy tiện.
- Không trả lỗi SQL chi tiết.
- Không để lộ đường dẫn hệ thống.
- Không để lộ tài khoản database.
- Không ghi mật khẩu hoặc token nhạy cảm vào log.
- Sử dụng password_hash và password_verify nếu cần xử lý đăng nhập.
- Thiết lập Session Cookie an toàn phù hợp với môi trường HTTP/HTTPS.
- Không tắt các cơ chế bảo mật chỉ để kiểm thử API.

## 47. Toàn vẹn dữ liệu

- Sử dụng Database Transaction.
- Kiểm tra trùng lịch trước khi tạo đơn.
- Khóa bản ghi sân.
- Khóa bản ghi dịch vụ.
- Khóa bản ghi khuyến mãi.
- Sử dụng Unique Constraint.
- Chống tạo đơn trùng lặp.
- Kiểm tra giá tại Backend.
- Không tạo đơn thiếu dữ liệu.
- Không lưu một phần đơn khi xảy ra lỗi.
- Không vượt số lượng dịch vụ.
- Không vượt lượt sử dụng khuyến mãi.

---

# PHẦN VII. KIỂM THỬ API BẰNG POSTMAN

## 48. Tạo Postman Collection

Tạo file:

```text
postman/SmashClub_Booking_API.postman_collection.json
```

Tạo file Environment:

```text
postman/SmashClub_Local.postman_environment.json
```

Biến môi trường:

```text
base_url = http://localhost:9000/badminton-management/backend/api

court_id = ID sân thực tế

booking_date = Ngày đặt hợp lệ

start_time = 18:00

end_time = 19:00

promotion_code = CHAO10

booking_id = ID đơn được tạo

request_token = Token của yêu cầu

csrf_token = Token bảo mật nếu có
```

Không hardcode ngày kiểm thử đã qua.

Không lưu mật khẩu thật vào Postman Collection hoặc Environment được commit lên Git.

## 49. Nội dung Postman Collection

Collection phải có đầy đủ các nhóm:

```text
Smash Club Booking API
├── Authentication
│   └── Get Current User
├── Courts
│   ├── Get Courts
│   ├── Get Court Detail
│   └── Get Availability
├── Services
│   └── Get Available Services
├── Promotions
│   └── Validate Promotion
├── Payment Methods
│   └── Get Payment Methods
└── Bookings
    ├── Calculate Booking
    ├── Create Booking
    ├── Get Booking Detail
    └── Get Booking History
```

Mỗi request phải có:

- HTTP Method.
- Endpoint.
- Query Parameters.
- Headers.
- Request Body nếu cần.
- Ví dụ Response.
- Test Script.
- Mô tả chức năng.

Nếu API yêu cầu đăng nhập, cung cấp hướng dẫn sử dụng cơ chế đăng nhập hiện có và Cookie/CSRF Token trong Postman.

## 50. Postman Test Script

Kiểm tra:

- HTTP Status Code.
- Content-Type JSON.
- success.
- message.
- data.
- Các trường dữ liệu bắt buộc.
- Tổng tiền chính xác.
- Trạng thái đơn.
- Trạng thái thanh toán.
- Booking ID.
- Booking Code.

Ví dụ:

```javascript
pm.test("Status code is 201", function () {
    pm.response.to.have.status(201);
});

pm.test("Response is JSON", function () {
    pm.response.to.be.json;
});

const response = pm.response.json();

pm.test("Booking created successfully", function () {
    pm.expect(response.success).to.eql(true);
});

pm.test("Booking status is pending", function () {
    pm.expect(response.data.booking_status)
        .to.eql("pending");
});

pm.test("Payment status is unpaid", function () {
    pm.expect(response.data.payment_status)
        .to.eql("unpaid");
});

pm.environment.set(
    "booking_id",
    response.data.booking_id
);
```

Điều chỉnh Test Script theo cấu trúc API thực tế.

---

# PHẦN VIII. KIỂM THỬ NGHIỆP VỤ

## 51. Danh sách trường hợp kiểm thử

| STT | Trường hợp | Kết quả mong đợi |
|---|---|---|
| 1 | Lấy danh sách sân | Hiển thị đúng dữ liệu MySQL |
| 2 | Chọn sân hoạt động | Thành công |
| 3 | Chọn sân bảo trì | Bị từ chối |
| 4 | Chọn sân ngừng hoạt động | Bị từ chối |
| 5 | Chưa chọn sân | Không được tiếp tục |
| 6 | Chọn ngày trong quá khứ | Bị từ chối |
| 7 | Chọn giờ đã qua | Bị từ chối |
| 8 | Giờ kết thúc nhỏ hơn giờ bắt đầu | Bị từ chối |
| 9 | Đặt dưới 1 giờ | Bị từ chối |
| 10 | Đặt ngoài giờ hoạt động | Bị từ chối |
| 11 | Đặt giờ còn trống | Thành công |
| 12 | Đặt trùng hoàn toàn | Bị từ chối |
| 13 | Đặt trùng một phần | Bị từ chối |
| 14 | Đặt bao phủ đơn khác | Bị từ chối |
| 15 | Đặt sát giờ kết thúc đơn khác | Thành công |
| 16 | Đặt khung giờ của đơn đã hủy | Thành công nếu còn trống |
| 17 | Đặt nhiều giờ | Tính đúng tiền |
| 18 | Đặt qua nhiều khung giá | Tính đúng từng giờ |
| 19 | Khung giờ chưa có giá | Bị từ chối |
| 20 | Không chọn dịch vụ | Thành công |
| 21 | Chọn số lượng âm | Bị từ chối |
| 22 | Chọn số lượng thập phân | Bị từ chối |
| 23 | Chọn vượt tồn kho | Bị từ chối |
| 24 | Dịch vụ ngừng hoạt động | Bị từ chối |
| 25 | Dụng cụ đã được giữ hết | Bị từ chối |
| 26 | Mã khuyến mãi hợp lệ | Giảm đúng tiền |
| 27 | Mã không tồn tại | Thông báo lỗi |
| 28 | Mã hết hạn | Thông báo lỗi |
| 29 | Mã chưa đến ngày áp dụng | Thông báo lỗi |
| 30 | Mã hết lượt | Thông báo lỗi |
| 31 | Không đủ giá trị tối thiểu | Không áp dụng mã |
| 32 | Thay đổi sân sau khi áp dụng mã | Kiểm tra lại |
| 33 | Chọn tiền mặt | Lưu đúng phương thức |
| 34 | Chọn chuyển khoản | Lưu đúng phương thức |
| 35 | Phương thức ngừng hoạt động | Bị từ chối |
| 36 | Chưa đồng ý chính sách | Không tạo đơn |
| 37 | Chưa đăng nhập | HTTP 401 |
| 38 | Không có quyền Customer | HTTP 403 |
| 39 | Tạo đơn hợp lệ | HTTP 201 |
| 40 | Nhấn xác nhận nhiều lần | Chỉ tạo một đơn |
| 41 | Gửi lại cùng request_token | Trả đơn cũ |
| 42 | Dùng token cũ với dữ liệu khác | HTTP 409 |
| 43 | Hai khách đặt cùng sân cùng giờ | Chỉ một đơn thành công |
| 44 | Hai khách tranh dịch vụ cuối cùng | Không vượt số lượng |
| 45 | Hai khách dùng lượt khuyến mãi cuối | Không vượt giới hạn |
| 46 | Lỗi khi lưu booking_services | Rollback toàn bộ |
| 47 | Sửa giá bằng DevTools | Backend tính lại |
| 48 | Sửa user_id bằng DevTools | Không thay đổi người đặt |
| 49 | Sửa payment_status | Không được chấp nhận |
| 50 | Xem đơn khách hàng khác | Bị từ chối |
| 51 | Quay lại bước trước | Giữ dữ liệu hợp lệ |
| 52 | Mất kết nối API | Thông báo lỗi |
| 53 | Giá thay đổi trước xác nhận | Yêu cầu xác nhận lại |
| 54 | Refresh trang thành công | Không tạo thêm đơn |
| 55 | Xem lịch sử đặt sân | Hiển thị đúng đơn |
| 56 | Kiểm tra database | Dữ liệu đầy đủ |
| 57 | Kiểm tra trên điện thoại | Responsive |
| 58 | API nhận sai HTTP Method | HTTP 405 |
| 59 | API nhận JSON sai định dạng | HTTP 400 |
| 60 | Phiên đăng nhập hết hạn | Yêu cầu đăng nhập lại |

Kiểm thử đồng thời phải sử dụng các request thực sự chạy song song, không chỉ gửi lần lượt.

Sử dụng dữ liệu kiểm thử riêng. Không xóa hoặc thay đổi dữ liệu nghiệp vụ thật để phục vụ kiểm thử.

## 52. Kiểm tra dữ liệu MySQL

Sau khi đặt sân thành công, kiểm tra:

- Bản ghi bookings được tạo.
- booking_code duy nhất.
- user_id đúng tài khoản.
- court_id đúng sân.
- booking_date đúng ngày.
- start_time và end_time đúng.
- court_fee đúng.
- service_fee đúng.
- discount_amount đúng.
- total_amount đúng.
- booking_status = pending.
- payment_status = unpaid.
- booking_services đầy đủ.
- Đơn giá dịch vụ đúng tại thời điểm đặt.
- Lượt sử dụng khuyến mãi được ghi nhận đúng.
- Không có dữ liệu trùng lặp.
- Lịch trống được cập nhật.

Không báo cáo kiểm thử thành công nếu chưa thực sự chạy kiểm thử.

---

# PHẦN IX. PHẠM VI VÀ TIÊU CHÍ HOÀN THÀNH

## 53. Giới hạn phạm vi

Chỉ triển khai nghiệp vụ đặt sân trực tuyến dành cho Customer và những thành phần kỹ thuật cần thiết.

Bao gồm:

- Cơ sở dữ liệu đặt sân.
- Backend PHP.
- API đặt sân.
- Kết nối Frontend.
- Quy trình đặt sân 7 bước.
- Kiểm tra lịch trống.
- Tính tiền.
- Dịch vụ đi kèm.
- Khuyến mãi.
- Lựa chọn phương thức thanh toán.
- Xác nhận đặt sân.
- Lịch sử đặt sân.
- Kiểm thử API.

Không triển khai:

- Quản lý nhân viên.
- Quản lý khách hàng toàn hệ thống.
- Quản lý sân dành cho Admin.
- Quản lý bảng giá dành cho Admin.
- Quản lý khuyến mãi dành cho Admin.
- Quản lý hóa đơn.
- Check-in.
- Check-out.
- Thanh toán trực tuyến thực tế.
- Quản lý doanh thu.
- Báo cáo thống kê.
- Nhập kho.
- Xuất kho.
- Trả dụng cụ.
- Nghiệp vụ hủy và hoàn tiền hoàn chỉnh.
- Các chức năng không liên quan.

Chỉ chỉnh sửa thành phần dùng chung khi thực sự cần thiết để nghiệp vụ đặt sân hoạt động chính xác.

## 54. Trình tự triển khai

### Giai đoạn 1 – Phân tích

- Đọc AGENTS.md.
- Đọc BOOKING_REQUIREMENTS.md.
- Kiểm tra mã nguồn.
- Kiểm tra giao diện.
- Kiểm tra database.
- Xác định phần cần tái sử dụng.

### Giai đoạn 2 – Database

- Thiết kế hoặc bổ sung bảng.
- Tạo Primary Key.
- Tạo Foreign Key.
- Tạo Index.
- Tạo Migration.
- Tạo Seed nếu cần.
- Kiểm tra dữ liệu.

### Giai đoạn 3 – Backend nền tảng

- Kết nối PDO.
- Chuẩn hóa JSON Response.
- Xác thực.
- Phân quyền.
- Validation.

### Giai đoạn 4 – API đọc dữ liệu

- API thông tin người dùng.
- API danh sách sân.
- API chi tiết sân.
- API lịch trống.
- API dịch vụ.
- API phương thức thanh toán.

### Giai đoạn 5 – API xử lý nghiệp vụ

- API khuyến mãi.
- API tính tiền.
- API tạo đơn.
- API chi tiết đơn.
- API lịch sử đơn.

### Giai đoạn 6 – Frontend

- Tạo API Service.
- Kết nối quy trình 7 bước.
- Quản lý trạng thái.
- Xử lý Loading.
- Xử lý lỗi.
- Cập nhật tổng tiền.
- Hoàn thiện xác nhận đặt sân.

### Giai đoạn 7 – Kiểm thử

- Kiểm thử giao diện.
- Kiểm thử API.
- Kiểm thử MySQL.
- Kiểm thử trùng lịch.
- Kiểm thử đồng thời.
- Kiểm thử bảo mật.
- Sửa lỗi.

### Giai đoạn 8 – Hoàn thiện

- Tạo Postman Collection.
- Tạo Postman Environment.
- Viết hướng dẫn sử dụng API.
- Viết hướng dẫn chạy dự án.
- Báo cáo kết quả.

## 55. Tiêu chí hoàn thành

- [ ] Đã kiểm tra mã nguồn hiện tại.
- [ ] Đã kiểm tra database hiện tại.
- [ ] Đã tạo hoặc bổ sung cấu trúc database cần thiết.
- [ ] Đã tạo SQL Migration.
- [ ] Đã kết nối PHP với MySQL.
- [ ] Đã triển khai API thông tin người dùng.
- [ ] Đã triển khai API danh sách sân.
- [ ] Đã triển khai API chi tiết sân.
- [ ] Đã triển khai API lịch trống.
- [ ] Đã triển khai API dịch vụ.
- [ ] Đã triển khai API khuyến mãi.
- [ ] Đã triển khai API phương thức thanh toán.
- [ ] Đã triển khai API tính tiền.
- [ ] Đã triển khai API tạo đơn.
- [ ] Đã triển khai API chi tiết đơn.
- [ ] Đã triển khai API lịch sử đặt sân.
- [ ] Đã kết nối Frontend với Backend.
- [ ] Đã hoàn thiện quy trình đặt sân 7 bước.
- [ ] Đã kiểm tra trùng lịch.
- [ ] Đã tính đúng tiền theo khung giờ.
- [ ] Đã kiểm tra số lượng dịch vụ.
- [ ] Đã kiểm tra khuyến mãi.
- [ ] Đã chống tạo đơn trùng lặp.
- [ ] Đã sử dụng Database Transaction.
- [ ] Đã kiểm tra đặt sân đồng thời.
- [ ] Đã lưu đơn thực tế vào MySQL.
- [ ] Đã lưu chi tiết dịch vụ.
- [ ] Đã hiển thị trang đặt sân thành công.
- [ ] Đã kết nối lịch sử đặt sân.
- [ ] Đã giữ nguyên giao diện hiện tại.
- [ ] Đã tạo Postman Collection.
- [ ] Đã tạo Postman Environment.
- [ ] Đã kiểm thử API thực tế.
- [ ] Đã kiểm tra dữ liệu trong MySQL.
- [ ] Đã sửa các lỗi phát hiện được.
- [ ] Không làm ảnh hưởng đến các nghiệp vụ khác.

Chỉ đánh dấu hoàn thành đối với những công việc đã thực sự thực hiện và kiểm chứng.

---

# PHẦN X. CHỈ THỊ THỰC HIỆN DÀNH CHO CODEX

## 56. Yêu cầu bắt buộc

Hãy trực tiếp làm việc trong thư mục:

`D:\xampp\htdocs\badminton-management`

Đọc AGENTS.md và BOOKING_REQUIREMENTS.md.

Không chỉ phân tích tài liệu.

Không chỉ lập kế hoạch.

Không chỉ đề xuất kiến trúc.

Không chỉ cung cấp code mẫu.

Không chỉ tạo file rỗng.

Không chỉ tạo Mock API.

Không chỉ tạo dữ liệu JSON giả.

Phải trực tiếp thực hiện:

1. Kiểm tra database badminton_management.
2. Kiểm tra cấu trúc mã nguồn.
3. Tạo hoặc cập nhật bảng cơ sở dữ liệu.
4. Viết SQL Migration.
5. Viết kết nối PHP PDO.
6. Viết đầy đủ Backend API.
7. Viết các hàm xử lý nghiệp vụ.
8. Kết nối API với MySQL.
9. Kết nối JavaScript với API.
10. Hoàn thiện quy trình đặt sân 7 bước.
11. Lưu đơn đặt sân thực tế.
12. Hoàn thiện trang xác nhận.
13. Kết nối lịch sử đặt sân.
14. Tạo Postman Collection.
15. Kiểm thử thực tế.
16. Sửa lỗi.
17. Báo cáo kết quả.

Ưu tiên tái sử dụng mã nguồn, giao diện, cấu trúc database và các thành phần hiện có.

Không tạo trùng lặp chức năng.

Không tự ý mở rộng phạm vi.

Không tự ý thực hiện thao tác có nguy cơ mất dữ liệu.

Nếu gặp vấn đề về quyền truy cập, kết nối MySQL, xác thực người dùng hoặc môi trường XAMPP, báo cáo chính xác vấn đề và tiếp tục hoàn thành những phần có thể thực hiện an toàn.

## 57. Báo cáo sau khi hoàn thành

Báo cáo theo cấu trúc:

### 57.1. Database

- Danh sách bảng hiện có được tái sử dụng.
- Danh sách bảng mới.
- Danh sách cột được bổ sung.
- Danh sách khóa ngoại.
- Danh sách Index.
- File SQL Migration.
- Kết quả áp dụng Migration.

### 57.2. Backend

- Danh sách file PHP.
- Danh sách API.
- HTTP Method.
- Endpoint.
- Chức năng.
- Trạng thái hoàn thành.

### 57.3. Frontend

- Danh sách file chỉnh sửa.
- Các bước đặt sân đã kết nối API.
- Các lỗi giao diện đã sửa.
- Các thay đổi trong quản lý trạng thái.

### 57.4. Kiểm thử

- Tổng số trường hợp kiểm thử.
- Số trường hợp thành công.
- Số trường hợp thất bại.
- Số trường hợp chưa thể kiểm thử.
- Kết quả kiểm thử API.
- Kết quả kiểm thử database.
- Kết quả kiểm thử đặt sân đồng thời.

### 57.5. Hướng dẫn sử dụng

- Cách khởi động Apache.
- Cách khởi động MySQL.
- Cách cấu hình kết nối database.
- Cách áp dụng SQL Migration.
- Cách truy cập website.
- Cách import Postman Collection.
- Cách kiểm thử nghiệp vụ đặt sân.

### 57.6. Các vấn đề còn tồn tại

- Những phần chưa hoàn thành.
- Những vấn đề cần xác nhận.
- Những giới hạn của hệ thống.
- Những đề xuất cải tiến ngoài phạm vi hiện tại.

Không báo cáo hoàn thành nếu chưa thực hiện đầy đủ.

Chỉ tập trung vào nghiệp vụ đặt sân trực tuyến.

HÃY BẮT ĐẦU TRIỂN KHAI NGAY.