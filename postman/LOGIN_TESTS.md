# Đăng nhập PHP Session — hướng dẫn và kiểm thử

Đã triển khai trực tiếp trong `C:\xampp\htdocs\badminton-management` ngày 01/12/2026 theo `LOGIN_TASK.md`. Đã đọc toàn bộ AGENTS.md và LOGIN_TASK.md. REGISTER_TASK.md không còn trong thư mục gốc tại thời điểm bắt đầu; đã đọc bản lưu từ lần điều chỉnh cấu trúc đăng ký trước, không tự khôi phục hoặc ghi đè file yêu cầu bị thiếu.

## API và cơ chế xác thực

**POST** `http://localhost:9000/badminton-management/backend/api/login.php`

Header: `Content-Type: application/json`

```json
{
  "email": "email-tai-khoan-da-dang-ky@example.test",
  "password": "mat-khau-cua-tai-khoan"
}
```

Dùng email/mật khẩu của tài khoản trong MySQL, không phải giá trị ví dụ. Email được trim và kiểm tra kiểu/định dạng/giới hạn 255 ký tự; mật khẩu giữ nguyên, kể cả khoảng trắng. PDO Prepared Statements tìm users theo email; password_verify xác thực hash. Sai email hoặc mật khẩu cùng trả 401 và cùng thông báo. Chỉ tài khoản active thuộc admin/staff/customer được đăng nhập; inactive/blocked trả 403 sau khi mật khẩu đã đúng. Role/URL gửi từ client bị bỏ qua. Không cập nhật dữ liệu tài khoản trong quá trình đăng nhập.

Kết quả: 200 thành công; 400 dữ liệu/JSON sai; 401 sai tài khoản/mật khẩu; 403 trạng thái/role bị từ chối; 405 phương thức khác POST; 500 lỗi hệ thống. Response không chứa mật khẩu/hash hoặc lỗi SQL riêng tư.

## PHP Session và trang đích

- session_regenerate_id(true) tại mỗi lần đăng nhập thành công.
- Session chỉ lưu user_id, full_name, email, role, logged_in; không lưu mật khẩu/hash.
- Cookie HttpOnly, SameSite=Lax, thời hạn phiên trình duyệt, đường dẫn dự án; Secure chỉ khi HTTPS thực sự bật. HTTP localhost không bắt buộc Secure.
- Strict session mode và only-cookies được bật trong API, không đổi php.ini hoặc XAMPP.
- Admin đến `frontend/admin/dashboard.html`; staff đến `frontend/staff/dashboard.html`; customer đến `frontend/customer/courts.html`. Các file đã tồn tại. Bỏ qua URL next, role và redirect_url do người dùng gửi.
- Để các trang sau chuyển hướng dùng cùng phiên, POST `{"action":"session"}` tới **cùng login.php**. Trả data là danh tính hiện tại hoặc null. API đọc lại role/status trong MySQL; không thêm API session riêng, không tin LocalStorage.
- Dữ liệu sân/đặt sân/hóa đơn vẫn là mẫu. Adapter cấp danh tính từ PHP Session cho lớp hiển thị mẫu; dữ liệu role/accountId cũ trong LocalStorage không còn xác thực được.
- Guard của HTML hỗ trợ chuyển hướng; các API nghiệp vụ tương lai vẫn phải kiểm tra Session/quyền tại backend. Không coi chuyển hướng frontend là cơ chế bảo mật đầy đủ.

## Chạy và kiểm thử bằng Postman

1. Bật Apache cổng 9000, MySQL cổng 3307 trong XAMPP.
2. Mở `http://localhost:9000/badminton-management/login.html`. Nếu tab giữ mã cũ, Ctrl+F5 hoặc mở `login.html?verify=login-20261201`.
3. Import `postman/login.postman_collection.json`.
4. Điền biến collection email/password của tài khoản active đã đăng ký; expected_role là customer, admin hoặc staff theo dữ liệu MySQL. Không chia sẻ collection chứa mật khẩu đã điền.
5. Bật Cookie Jar và chạy 23 request theo thứ tự (01–15 cho đăng nhập, 16–23 bổ sung kiểm tra đăng xuất/CSRF/phiên bị hủy). Kiểm tra PHPSESSID trong Cookies; không cần chép Session ID vào body hoặc LocalStorage.
6. Khi có tài khoản thử admin/inactive/blocked riêng, gửi body tương ứng và đối chiếu 200/403 theo bảng dưới; không sửa trạng thái tài khoản thật để thử. Nếu chạy cả collection bằng tài khoản admin, đặt expected_role=admin.
7. Lỗi kết nối database chỉ kiểm tra trong bản sao biệt lập; không ngắt MySQL hay sửa cấu hình thật.

Collection đã được kiểm tra JSON, đường dẫn và cú pháp script; chưa chạy bằng ứng dụng Postman. Các kiểm tra HTTP thực tế bên dưới được thực hiện trực tiếp trên Apache.

## File tạo mới

| File | Chức năng |
| --- | --- |
| backend/api/login.php | Toàn bộ đăng nhập và đọc PHP Session trong cùng endpoint; dùng backend/config/database.php có sẵn. |
| postman/login.postman_collection.json | 23 request Postman cho đăng nhập/đăng xuất; không chứa tài khoản hoặc mật khẩu hardcode. |
| postman/LOGIN_TESTS.md | Hướng dẫn và kết quả thực tế của nhiệm vụ. |

## File chỉnh sửa

| File | Thay đổi |
| --- | --- |
| frontend/assets/js/auth.js | Email thật, bỏ tài khoản mẫu, vô hiệu hóa nhớ dài hạn; validate/Fetch, trạng thái nút và chuyển hướng cố định theo role backend; giữ đăng ký và ẩn/hiện mật khẩu. |
| frontend/assets/js/api.js | login/session luôn gọi PHP dù USE_MOCK_DATA=true; danh tính trả về từ PHP; xử lý lỗi mạng/HTTP/JSON/timeout. |
| frontend/assets/js/mock-service.js | Bỏ xác thực bằng LocalStorage và nhánh login/session/logout giả; lớp nghiệp vụ mẫu chỉ nhận danh tính từ Session đã kiểm tra ở PHP. |
| frontend/assets/js/mock-data.js | Bỏ ba tài khoản/mật khẩu hardcode; giữ dữ liệu sân và nghiệp vụ mẫu. |
| frontend/assets/js/common.js | Guard lấy phiên từ PHP; nút đăng xuất nay gọi logout.php theo nhiệm vụ tiếp theo; xem LOGOUT_TESTS.md. |
| frontend/assets/js/app.js | Nạp các module dùng PHP Session, giữ logic hiển thị nghiệp vụ hiện có. |
| login.html, register.html | Cập nhật phiên bản module để tải mã mới; không đổi CSS/bố cục. |
| frontend/admin/dashboard.html, frontend/customer/courts.html | Cập nhật phiên bản module trang đích. |
| AGENTS.md, README.md, backend/README.md, VERIFICATION.md | Cập nhật phạm vi backend, Session, hướng dẫn và kết quả. |
| postman/REGISTER_TESTS.md | Cập nhật ghi chú rằng tài khoản đã đăng ký nay có thể đăng nhập thật. |

## Kết quả kiểm thử thực tế

| Kiểm tra | Kết quả |
| --- | --- |
| HTTP trên Apache/MySQL | **51/51** kiểm tra đạt, gồm đăng ký hồi quy, dữ liệu sai, email không có, sai mật khẩu, SQL Injection, role/URL gửi từ client, cookie, strict session và đổi Session ID. |
| Cookie/PHP Session thực tế | Cookie HttpOnly/SameSite=Lax, không Secure trên HTTP, không hết hạn dài hạn; Session ID đổi mỗi lần thành công; file session chứa đúng năm trường, không có mật khẩu/hash. |
| Admin hợp lệ | 200, role=admin, đích dashboard; kiểm thử trong bản sao API với dữ liệu biệt lập. Không tạo admin trong MySQL thật. |
| Customer hợp lệ | 200 trên Apache/MySQL thật; chuyển hướng đúng courts. |
| Inactive/blocked | 403 đúng thông báo trong bản sao biệt lập; mật khẩu sai vẫn 401 trước khi tiết lộ trạng thái. |
| HTTPS và lỗi DB/hệ thống | Cookie Secure khi HTTPS, lỗi 500 được che; kiểm thử trong bản sao biệt lập, không ngắt dịch vụ thật. |
| Tổng kiểm thử biệt lập | **14/14** tình huống đạt. Bản sao dùng nguyên mã API; fixture dùng SQLite bộ nhớ hoặc cấu hình lỗi để không sửa MySQL thật. |
| JavaScript | **15/15** nhóm đạt: đúng endpoint/cookie, không quay về mock khi lỗi, dữ liệu giả role admin trong LocalStorage không xác thực được, validate, chống gửi lặp, lỗi, điều hướng hai vai trò và hồi quy đăng ký. |
| Trình duyệt thực tế | Đăng nhập sai báo lỗi, giữ form, bật lại nút; ẩn/hiện mật khẩu hoạt động. Đăng nhập đúng chuyển đến courts, header hiện tên thật; tải lại vẫn có phiên; customer vào dashboard admin được chuyển về courts. Không quan sát lỗi/cảnh báo console. |
| Đăng ký hồi quy | 201 cho tài khoản thử mới, 409 khi trùng; kiểm tra JS reset form/không tự đăng nhập và hash đã lưu đúng. File backend/api/register.php không đổi. |
| Bảo toàn dữ liệu | Cấu trúc users không đổi. Dấu vân tay toàn bộ **20** tài khoản có sẵn trước/sau đều khớp. Chỉ thêm một customer thử qua API đăng ký, ID **63**; số dòng **20 → 21**. |
| Cấu hình/giao diện | Hash backend/config/database.php và mọi CSS không đổi; không tạo thư mục API ở gốc hoặc API trùng lặp. |

## Giới hạn và phạm vi còn lại

- MySQL thật hiện chưa có admin/inactive/blocked để kiểm thử trực tiếp; các nhánh này được kiểm thử bằng fixture biệt lập, không báo là đã đăng nhập admin trên trình duyệt thật.
- Đăng xuất đã được bổ sung trong nhiệm vụ tiếp theo bằng backend/api/logout.php; xem LOGOUT_TESTS.md. Khôi phục/đổi mật khẩu, ghi nhớ dài hạn và backend nghiệp vụ khác chưa triển khai.
- Backend nghiệp vụ và liên kết hồ sơ/dữ liệu đặt sân thật vẫn thuộc nhiệm vụ sau; dữ liệu ngoài đăng ký/đăng nhập còn là mẫu.
- REGISTER_TASK.md thiếu ở gốc lúc bắt đầu; không tự tạo lại. Không sửa LOGIN_TASK.md.
- Không còn lỗi đăng nhập quan sát được trong các kiểm thử đã thực hiện; chưa kiểm tra mọi trình duyệt/thiết bị hoặc HTTPS Apache thực tế.

Để kiểm thử staff bằng collection hiện có, điền email/mật khẩu tài khoản staff của bạn và đặt expected_role=staff. Không lưu mật khẩu đã điền vào collection chia sẻ.

## Bổ sung đăng nhập staff — 01/12/2026

- Đã rà soát các tệp mã nguồn và cấu trúc hiện tại. Tài khoản staff được người dùng chỉ định đã tồn tại (ID 65), role=staff, status=active; mật khẩu cung cấp khớp hash. Không tạo hoặc cập nhật tài khoản, không hardcode email/mật khẩu trong PHP/JavaScript.
- Sửa ba điểm: thêm staff vào bản đồ đích của backend/api/login.php (đăng nhập và đọc Session), cho phép role staff trong frontend/assets/js/api.js, thêm trang đích staff ở frontend/assets/js/auth.js.
- Trang đích: http://localhost:9000/badminton-management/frontend/staff/dashboard.html. Vai trò vẫn lấy từ MySQL; role/URL gửi từ client không nâng quyền.
- Các thay đổi còn lại ở mã nguồn chỉ là phiên bản import/module để trình duyệt tải bản hỗ trợ ba vai trò; CSS và thiết kế giữ nguyên.
- **12/12 kiểm tra HTTP thực tế đạt:** đăng nhập staff, giữ phiên, bỏ qua role/URL giả, trang staff HTTP 200, logout staff, customer hồi quy và đăng ký trùng.
- **15/15 nhóm JavaScript đạt**, gồm điều hướng đúng admin/staff/customer, xử lý lỗi, không tin LocalStorage, logout và hồi quy đăng ký.
- **16/16 tình huống backend biệt lập đạt:** ba vai trò hợp lệ, role lạ bị chặn, inactive/blocked, Session và lỗi hệ thống. Không tạo admin hoặc sửa trạng thái tài khoản thật.
- **Trình duyệt thực tế đạt:** đăng nhập tài khoản staff được chỉ định, hiển thị dashboard và menu nhân viên; tải lại vẫn giữ phiên; truy cập dashboard admin được đưa về dashboard staff; đăng xuất về login; Back sau logout không vào được trang staff. Không quan sát lỗi/cảnh báo console.
- Cấu trúc MySQL và dấu vân tay của toàn bộ **23** tài khoản trước/sau khớp hoàn toàn. API đăng ký, logout, file PDO và CSS giữ nguyên.
- Postman vẫn 23 request, đã bổ sung staff vào kiểm tra đường dẫn chuyển hướng. Khi thử staff, đặt expected_role=staff. Không đưa mật khẩu vào mã nguồn hoặc tài liệu.
