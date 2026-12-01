# TASK: PHÁT TRIỂN CHỨC NĂNG ĐĂNG NHẬP

## 1. Giới thiệu nhiệm vụ

Tôi đang phát triển website quản lý sân cầu lông Badminton Management.

Hiện tại, giao diện frontend đã được xây dựng và chức năng đăng ký tài khoản đã được triển khai.

Nhiệm vụ tiếp theo là xây dựng API đăng nhập bằng PHP thuần và kết nối giao diện đăng nhập hiện tại với cơ sở dữ liệu MySQL.

Trước khi thực hiện, hãy đọc file AGENTS.md, REGISTER_TASK.md và kiểm tra cấu trúc mã nguồn hiện tại của dự án.

## 2. Công nghệ và môi trường phát triển

- Tên dự án: badminton-management.
- Frontend: HTML/CSS thuần.
- Backend: PHP thuần.
- Kết nối frontend và backend: JavaScript Fetch API.
- Database: MySQL.
- Công cụ quản lý database: phpMyAdmin.
- Môi trường: XAMPP.
- Apache HTTP Port: 9000.
- Apache HTTPS Port: 443.
- MySQL Port: 3307.
- Database Host: localhost.
- Database Name: badminton_management.
- Database Username: root.
- Database Password: sử dụng cấu hình hiện tại.
- Kết nối database: PDO.
- Kiểm thử API: Postman.
- Quản lý trạng thái đăng nhập: PHP Session.

Không sử dụng Laravel, Node.js, React, Vue hoặc các framework khác.

## 3. Phạm vi thực hiện

Chỉ thực hiện chức năng đăng nhập, bao gồm:

- Xây dựng API đăng nhập.
- Kết nối API với database.
- Kiểm tra email và mật khẩu.
- Kiểm tra trạng thái tài khoản.
- Xác định vai trò người dùng.
- Tạo PHP Session sau khi đăng nhập thành công.
- Kết nối giao diện đăng nhập với API.
- Chuyển hướng người dùng đến giao diện phù hợp với vai trò.
- Kiểm thử API bằng Postman.

Không triển khai chức năng đăng xuất, quên mật khẩu, đổi mật khẩu, đặt sân, thanh toán hoặc những chức năng nghiệp vụ khác.

## 4. Cấu trúc cơ sở dữ liệu

Cơ sở dữ liệu badminton_management và bảng users đã được tạo thủ công trên phpMyAdmin bằng đoạn SQL sau:

```sql
USE badminton_management;

CREATE TABLE IF NOT EXISTS users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    full_name VARCHAR(100) NOT NULL,
    phone VARCHAR(15) NOT NULL UNIQUE,
    email VARCHAR(255) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    role ENUM('admin', 'customer') NOT NULL DEFAULT 'customer',
    terms_accepted BOOLEAN NOT NULL DEFAULT FALSE,
    status ENUM('active', 'inactive', 'blocked') NOT NULL DEFAULT 'active',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
        ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB
DEFAULT CHARSET=utf8mb4
COLLATE=utf8mb4_unicode_ci;
```

Yêu cầu bắt buộc:

- Sử dụng đúng cấu trúc bảng users hiện tại.
- Không thay đổi tên bảng hoặc tên thuộc tính.
- Không tạo thêm bảng dữ liệu.
- Không tạo migration.
- Không sử dụng ORM.
- Không bổ sung thuộc tính username.
- Giữ nguyên kiểu dữ liệu ENUM của role và status.
- Không bổ sung vai trò staff.
- Không chỉnh sửa hoặc xóa dữ liệu tài khoản hiện có.

## 5. Quy định cấu trúc thư mục

Tất cả các API PHP bắt buộc phải nằm trong thư mục backend/api/.

Cấu trúc các file liên quan:

```text
backend/
├── api/
│   ├── register.php
│   ├── login.php
│   └── test_connection.php
├── config/
│   └── database.php
├── helpers/
├── middleware/
└── uploads/
```

Yêu cầu:

- Tạo API đăng nhập tại backend/api/login.php.
- Mỗi API phải được viết trong một file PHP riêng biệt.
- Toàn bộ nghiệp vụ đăng nhập được xử lý trong file login.php.
- Không tạo thư mục api ở thư mục gốc.
- Không chia API thành controller, model, repository hoặc service.
- Sử dụng lại file backend/config/database.php.
- Không tạo thêm file kết nối database trùng lặp.
- Kiểm tra vị trí file JavaScript hiện tại trước khi tạo file mới.
- Ưu tiên sử dụng lại file JavaScript xử lý đăng nhập nếu đã tồn tại.

## 6. Xây dựng API đăng nhập

Tạo file:

```text
backend/api/login.php
```

Thông tin API:

- HTTP Method: POST.
- Request Content-Type: application/json.
- Response Content-Type: application/json.

Endpoint:

```text
http://localhost:9000/badminton-management/backend/api/login.php
```

Sử dụng file kết nối database hiện có:

```php
require_once __DIR__ . "/../config/database.php";
```

Sử dụng đối tượng PDO trong file cấu hình hiện tại.

API nhận dữ liệu JSON thông qua php://input.

Dữ liệu đầu vào:

```json
{
  "email": "nguyenvana@gmail.com",
  "password": "Test123456"
}
```

## 7. Xử lý nghiệp vụ đăng nhập

### 7.1. Kiểm tra phương thức HTTP

Chỉ chấp nhận phương thức POST.

Nếu sử dụng phương thức khác, trả về HTTP Status 405.

### 7.2. Kiểm tra dữ liệu đầu vào

Đối với email:

- Không được để trống.
- Phải là chuỗi.
- Loại bỏ khoảng trắng ở đầu và cuối.
- Kiểm tra định dạng bằng FILTER_VALIDATE_EMAIL.
- Không vượt quá 255 ký tự.

Đối với mật khẩu:

- Không được để trống.
- Phải là chuỗi.
- Không tự ý loại bỏ khoảng trắng.
- Không thay đổi nội dung mật khẩu người dùng nhập.

Kiểm tra trường hợp JSON không hợp lệ hoặc thiếu thuộc tính bắt buộc.

Nếu dữ liệu không hợp lệ, trả về HTTP Status 400.

### 7.3. Tìm kiếm tài khoản

Sử dụng email để tìm kiếm tài khoản trong bảng users.

Sử dụng PDO Prepared Statements với câu lệnh SQL:

```sql
SELECT
    id,
    full_name,
    phone,
    email,
    password,
    role,
    status
FROM users
WHERE email = :email
LIMIT 1;
```

Không nối trực tiếp dữ liệu người dùng vào câu lệnh SQL.

Nếu không tìm thấy tài khoản, trả về thông báo:

"Email hoặc mật khẩu không chính xác."

### 7.4. Kiểm tra mật khẩu

Chức năng đăng ký trước đó đã sử dụng password_hash() để băm mật khẩu trước khi lưu vào database.

Vì vậy, khi đăng nhập phải sử dụng:

```php
password_verify($password, $user['password']);
```

Không sử dụng password_hash() để băm lại mật khẩu rồi so sánh trực tiếp.

Không sử dụng MD5, SHA1 hoặc so sánh mật khẩu dạng văn bản thuần túy.

Nếu mật khẩu không chính xác, trả về HTTP Status 401 với thông báo:

"Email hoặc mật khẩu không chính xác."

Sử dụng chung thông báo này cho cả trường hợp email không tồn tại và mật khẩu không chính xác.

### 7.5. Kiểm tra trạng thái tài khoản

Sau khi xác thực email và mật khẩu thành công, kiểm tra thuộc tính status.

Bảng users có ba trạng thái:

| Status   | Ý nghĩa         | Xử lý              |
| -------- | --------------- | ------------------ |
| active   | Đang hoạt động  | Cho phép đăng nhập |
| inactive | Ngừng hoạt động | Từ chối đăng nhập  |
| blocked  | Bị khóa         | Từ chối đăng nhập  |

Nếu status là inactive, trả về HTTP Status 403 với thông báo:

"Tài khoản của bạn hiện không hoạt động."

Nếu status là blocked, trả về HTTP Status 403 với thông báo:

"Tài khoản của bạn đã bị khóa. Vui lòng liên hệ quản trị viên."

Chỉ cho phép tài khoản có status là active đăng nhập.

### 7.6. Xác định vai trò người dùng

Bảng users hiện chỉ có hai vai trò:

- admin: Quản trị viên.
- customer: Khách hàng.

Vai trò phải được lấy trực tiếp từ database sau khi xác thực tài khoản.

Không nhận role từ frontend để xác định quyền hạn.

Không cho phép người dùng tự chọn vai trò khi đăng nhập.

Không xử lý vai trò staff vì database hiện tại không hỗ trợ vai trò này.

Kiểm tra cấu trúc thư mục frontend/admin/ và frontend/customer/ để xác định trang đích phù hợp.

Sử dụng ánh xạ vai trò và đường dẫn chuyển hướng rõ ràng, dễ bảo trì.

Không tự ý tạo mới dashboard nếu giao diện tương ứng đã tồn tại.

Nếu chưa có trang đích phù hợp, hãy báo cáo vấn đề thay vì tự ý triển khai thêm chức năng.

## 8. Quản lý trạng thái đăng nhập bằng PHP Session

Sử dụng PHP Session để quản lý trạng thái đăng nhập.

Khởi tạo session trước khi gửi nội dung phản hồi.

Sau khi đăng nhập thành công, sử dụng:

```php
session_regenerate_id(true);
```

Lưu các thông tin cần thiết vào session:

```php
$_SESSION['user_id'] = $user['id'];
$_SESSION['full_name'] = $user['full_name'];
$_SESSION['email'] = $user['email'];
$_SESSION['role'] = $user['role'];
$_SESSION['logged_in'] = true;
```

Yêu cầu:

- Không lưu mật khẩu gốc trong session.
- Không lưu mật khẩu đã băm trong session.
- Không sử dụng Local Storage làm cơ chế xác thực chính.
- Không sử dụng dữ liệu role trong Local Storage để quyết định quyền truy cập.
- Thiết lập cookie session với HttpOnly và SameSite=Lax.
- Bật Secure khi website thực sự chạy bằng HTTPS.
- Không bật Secure bắt buộc trên localhost HTTP vì có thể khiến session không hoạt động.

Các API cần xác thực trong tương lai phải kiểm tra PHP Session tại backend.

Việc chuyển hướng frontend không được xem là cơ chế bảo mật hoặc phân quyền đầy đủ.

## 9. Định dạng phản hồi API

Tất cả phản hồi sử dụng JSON và JSON_UNESCAPED_UNICODE.

### 9.1. Đăng nhập thành công

HTTP Status: 200 OK.

```json
{
  "success": true,
  "message": "Đăng nhập thành công!",
  "data": {
    "id": 1,
    "full_name": "Nguyen Van A",
    "email": "nguyenvana@gmail.com",
    "role": "customer"
  }
}
```

Có thể bổ sung redirect_url chứa đường dẫn trang đích đã được xác định từ cấu trúc dự án thực tế.

Không trả về mật khẩu hoặc mật khẩu đã băm.

### 9.2. Dữ liệu không hợp lệ

HTTP Status: 400 Bad Request.

```json
{
  "success": false,
  "message": "Vui lòng nhập đầy đủ email và mật khẩu."
}
```

### 9.3. Sai thông tin đăng nhập

HTTP Status: 401 Unauthorized.

```json
{
  "success": false,
  "message": "Email hoặc mật khẩu không chính xác."
}
```

### 9.4. Tài khoản bị khóa

HTTP Status: 403 Forbidden.

```json
{
  "success": false,
  "message": "Tài khoản của bạn đã bị khóa."
}
```

### 9.5. Sai phương thức HTTP

HTTP Status: 405 Method Not Allowed.

```json
{
  "success": false,
  "message": "Phương thức không được hỗ trợ."
}
```

### 9.6. Lỗi hệ thống

HTTP Status: 500 Internal Server Error.

```json
{
  "success": false,
  "message": "Đã xảy ra lỗi hệ thống. Vui lòng thử lại sau."
}
```

Không trả về thông tin lỗi SQL, thông tin kết nối database hoặc stack trace.

## 10. Kết nối giao diện đăng nhập với API

Kiểm tra file login.html hiện tại và các file JavaScript liên quan.

Giao diện đăng nhập hiện tại bao gồm:

- Email hoặc tên đăng nhập.
- Mật khẩu.
- Checkbox ghi nhớ đăng nhập.
- Nút đăng nhập.
- Liên kết quên mật khẩu.
- Liên kết đăng ký miễn phí.
- Khu vực tài khoản mẫu.

Thực hiện các thay đổi sau:

### 10.1. Trường email

Đổi nhãn "Email hoặc tên đăng nhập" thành "Địa chỉ email".

Đổi placeholder thành "Nhập địa chỉ email".

Sử dụng input type="email".

Lý do: Bảng users không có thuộc tính username.

### 10.2. Trường mật khẩu

Giữ nguyên giao diện hiện tại.

Giữ nguyên chức năng ẩn và hiện mật khẩu.

Sử dụng input type="password" mặc định.

### 10.3. Checkbox ghi nhớ đăng nhập

Trong phạm vi nhiệm vụ hiện tại, chưa triển khai chức năng ghi nhớ đăng nhập dài hạn bằng token.

Tạm thời ẩn hoặc vô hiệu hóa checkbox ghi nhớ đăng nhập để tránh gây hiểu nhầm.

Không lưu email và mật khẩu hoặc thông tin xác thực nhạy cảm vào Local Storage để giả lập chức năng ghi nhớ đăng nhập.

### 10.4. Loại bỏ tài khoản mẫu

Xóa khu vực "Khám phá với tài khoản mẫu", bao gồm các lựa chọn:

- Quản trị viên.
- Nhân viên.
- Khách hàng.

Loại bỏ chức năng tự động điền tài khoản mẫu.

Loại bỏ logic đăng nhập giả lập, tài khoản hardcode hoặc xác thực bằng dữ liệu Local Storage.

Xóa hoặc cập nhật dòng thông báo cũ cho biết dữ liệu chỉ được lưu trong trình duyệt và chưa có xác thực thật.

Tất cả tài khoản phải được xác thực thông qua API PHP và database MySQL.

### 10.5. Gửi dữ liệu đến API

Sử dụng JavaScript Fetch API.

Ví dụ về cách gửi request:

```javascript
const response = await fetch("./backend/api/login.php", {
  method: "POST",
  headers: {
    "Content-Type": "application/json",
  },
  credentials: "same-origin",
  body: JSON.stringify({
    email: email,
    password: password,
  }),
});
```

Điều chỉnh đường dẫn dựa trên vị trí thực tế của file login.html.

Yêu cầu xử lý JavaScript:

- Sử dụng event submit của form.
- Sử dụng event.preventDefault().
- Kiểm tra dữ liệu trước khi gửi API.
- Sử dụng async/await.
- Xử lý kết quả JSON trả về.
- Kiểm tra HTTP Status Code.
- Hiển thị thông báo lỗi từ backend một cách an toàn.
- Vô hiệu hóa nút đăng nhập khi đang gửi request.
- Khôi phục nút đăng nhập sau khi xử lý.
- Xử lý lỗi kết nối mạng.
- Không tải lại trang khi đăng nhập thất bại.
- Không ghi mật khẩu vào console.log().
- Không lưu mật khẩu trong Local Storage hoặc Session Storage.

## 11. Chuyển hướng sau khi đăng nhập

Sau khi API xác thực thành công:

- Nếu role là admin: chuyển hướng đến giao diện quản trị viên.
- Nếu role là customer: chuyển hướng đến giao diện khách hàng.

Kiểm tra cấu trúc thực tế của hai thư mục:

```text
frontend/admin/
frontend/customer/
```

Xác định đúng file HTML hiện có để chuyển hướng.

Không chuyển hướng đến những file chưa tồn tại.

Không cho phép URL do người dùng cung cấp quyết định trang chuyển hướng.

Vai trò phải dựa trên kết quả xác thực từ backend.

## 12. Yêu cầu về giao diện

- Giữ nguyên bố cục giao diện đăng nhập hiện tại.
- Giữ nguyên màu sắc, logo, font chữ và hình ảnh.
- Giữ nguyên chức năng ẩn và hiện mật khẩu.
- Giữ nguyên liên kết đăng ký miễn phí.
- Giữ nguyên liên kết về trang chủ.
- Giữ nguyên liên kết quên mật khẩu nhưng không triển khai chức năng quên mật khẩu.
- Chỉ chỉnh sửa những thành phần cần thiết để đăng nhập hoạt động với backend thật.
- Không thiết kế lại toàn bộ website.
- Không ảnh hưởng đến chức năng đăng ký đã hoàn thành.

## 13. Kiểm thử API bằng Postman

Method:

```text
POST
```

URL:

```text
http://localhost:9000/badminton-management/backend/api/login.php
```

Headers:

```text
Content-Type: application/json
```

Body → raw → JSON:

```json
{
  "email": "nguyenvana@gmail.com",
  "password": "Test123456"
}
```

Sử dụng tài khoản đã đăng ký thành công trước đó để kiểm thử.

Kiểm tra các trường hợp sau:

| STT | Trường hợp kiểm thử             | Kết quả mong đợi      |
| --- | ------------------------------- | --------------------- |
| 1   | Email và mật khẩu đúng          | 200                   |
| 2   | Email không tồn tại             | 401                   |
| 3   | Mật khẩu không chính xác        | 401                   |
| 4   | Bỏ trống email                  | 400                   |
| 5   | Bỏ trống mật khẩu               | 400                   |
| 6   | Email sai định dạng             | 400                   |
| 7   | Tài khoản inactive              | 403                   |
| 8   | Tài khoản blocked               | 403                   |
| 9   | Tài khoản admin hợp lệ          | 200                   |
| 10  | Tài khoản customer hợp lệ       | 200                   |
| 11  | Sử dụng phương thức GET         | 405                   |
| 12  | JSON không hợp lệ               | 400                   |
| 13  | Thử SQL Injection               | Không đăng nhập được  |
| 14  | Lỗi kết nối database            | 500                   |
| 15  | Gửi thêm role admin từ frontend | Không được nâng quyền |

Kiểm tra cookie PHP Session trong Postman sau khi đăng nhập thành công.

Nếu cần kiểm thử tài khoản inactive hoặc blocked, sử dụng tài khoản thử nghiệm riêng. Không tự ý chỉnh sửa trạng thái của tài khoản thật.

Không báo cáo kiểm thử thành công nếu chưa thực sự kiểm thử.

## 14. Yêu cầu về bảo mật

- Sử dụng PDO Prepared Statements để chống SQL Injection.
- Sử dụng password_verify() để xác thực mật khẩu.
- Sử dụng PHP Session để xác thực người dùng.
- Tạo lại Session ID sau khi đăng nhập thành công.
- Không tin tưởng role được gửi từ frontend.
- Không trả mật khẩu về frontend.
- Không lưu mật khẩu trong trình duyệt.
- Không để lộ thông tin lỗi hệ thống.
- Không sử dụng tài khoản hardcode.
- Không tự động tạo tài khoản admin.
- Không sử dụng wildcard CORS không cần thiết.
- Giữ frontend và backend cùng origin trên Apache.

## 15. Quy trình thực hiện

Hãy thực hiện theo thứ tự:

1. Đọc AGENTS.md.
2. Đọc REGISTER_TASK.md.
3. Phân tích cấu trúc dự án hiện tại.
4. Kiểm tra API đăng ký đã có.
5. Kiểm tra file backend/config/database.php.
6. Kiểm tra giao diện login.html.
7. Kiểm tra logic JavaScript đăng nhập hiện tại.
8. Tạo backend/api/login.php.
9. Xây dựng nghiệp vụ xác thực tài khoản.
10. Triển khai PHP Session.
11. Kết nối frontend với API.
12. Loại bỏ chức năng đăng nhập giả lập.
13. Xử lý chuyển hướng theo vai trò.
14. Kiểm tra cú pháp PHP và JavaScript.
15. Kiểm thử API và giao diện nếu môi trường cho phép.
16. Cập nhật tài liệu và Postman Collection nếu có.

## 16. Kết quả cần đạt được

Sau khi hoàn thành, người dùng có thể nhập email và mật khẩu tại trang login.html.

JavaScript sẽ gửi thông tin đến API backend/api/login.php.

API sẽ kết nối với database, tìm kiếm tài khoản, kiểm tra mật khẩu, kiểm tra trạng thái, xác định vai trò và tạo PHP Session.

Nếu đăng nhập thành công, người dùng được chuyển hướng đến giao diện phù hợp.

Nếu đăng nhập thất bại, giao diện hiển thị thông báo lỗi tương ứng.

Hãy trực tiếp tạo và chỉnh sửa mã nguồn trong dự án, không chỉ cung cấp code mẫu hoặc hướng dẫn lý thuyết.

Sau khi hoàn thành, hãy báo cáo:

- Danh sách file đã tạo mới.
- Danh sách file đã chỉnh sửa.
- Đường dẫn API đăng nhập.
- Cơ chế xác thực tài khoản.
- Cơ chế quản lý PHP Session.
- Đường dẫn chuyển hướng của admin và customer.
- Hướng dẫn kiểm thử bằng Postman.
- Kết quả kiểm thử thực tế.
- Những vấn đề còn tồn tại nếu có.

Chỉ thực hiện chức năng đăng nhập. Không tự ý phát triển thêm những chức năng nằm ngoài phạm vi nhiệm vụ.
