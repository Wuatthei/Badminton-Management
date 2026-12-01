# Backend PHP

Tất cả API PHP nằm trong `backend/api/`, mỗi API một file riêng biệt. Tất cả cấu hình backend nằm trong `backend/config/`. Không tạo thư mục API ở gốc dự án hoặc API trùng lặp.

```text
backend/
├── api/
│   ├── register.php
│   ├── login.php
│   ├── logout.php
│   └── test_connection.php
├── config/
│   └── database.php
└── README.md
```

- Đăng ký: POST `http://localhost:9000/badminton-management/backend/api/register.php`, Content-Type `application/json`.
- Dùng chung `backend/config/database.php` để kết nối PDO/MySQL. Trong API dùng `require_once __DIR__ . '/../config/database.php';`.
- `test_connection.php` là công cụ kiểm tra kết nối đã có.
- Đăng nhập: POST `http://localhost:9000/badminton-management/backend/api/login.php`, body JSON gồm email/password.
- Đọc phiên cho các trang sau đăng nhập: cùng login.php, POST `{ "action": "session" }`. Danh tính/role được kiểm tra lại trong MySQL; không thêm API phiên riêng.
- Session ID được tạo lại khi đăng nhập, cookie HttpOnly/SameSite=Lax/Secure theo HTTPS. Không lưu mật khẩu hoặc hash vào session.
- Đăng xuất: POST `http://localhost:9000/badminton-management/backend/api/logout.php`, header `X-Requested-With: XMLHttpRequest`, không body. Hủy toàn bộ Session và cookie; không truy vấn MySQL, không kiểm tra role.
- Kiểm tra Origin/Referer/Sec-Fetch-Site chống request khác nguồn; Postman không gửi Origin vẫn cần header tùy chỉnh. Sai nguồn/thiếu header trả 403; sai method 405; lỗi hệ thống 500.
- Backend đã có đăng ký/đăng nhập/đăng xuất; không triển khai khôi phục hoặc đổi mật khẩu trong nhiệm vụ này.

Xem `../postman/REGISTER_TESTS.md`, `../postman/LOGIN_TESTS.md`, `../postman/LOGOUT_TESTS.md` và `../VERIFICATION.md` để kiểm thử; không thay đổi cấu trúc bảng MySQL hoặc giao diện frontend khi điều chỉnh đường dẫn.

Đăng nhập hỗ trợ ba vai trò theo MySQL: admin → frontend/admin/dashboard.html; staff → frontend/staff/dashboard.html; customer → frontend/customer/courts.html. Đọc lại Session cũng chấp nhận staff. Không hardcode tài khoản, không thay đổi đăng ký hoặc logout.
