# Đăng xuất — triển khai và kiểm thử

Đã thực hiện trực tiếp trong `C:\xampp\htdocs\badminton-management` ngày 01/12/2026. Đã đọc toàn bộ AGENTS.md và rà soát cơ chế Session của login.php, adapter API, hai hàm dựng giao diện admin/staff và customer cùng mọi nút .logout-button.

## API

**POST** `http://localhost:9000/badminton-management/backend/api/logout.php`

Header bắt buộc: **X-Requested-With: XMLHttpRequest**. Không cần body hoặc Content-Type JSON. Frontend dùng credentials=same-origin để gửi cookie.

```json
{
  "success": true,
  "message": "Đăng xuất thành công!"
}
```

HTTP 200 khi hoàn tất hoặc đã đăng xuất trước đó; 405 và Allow: POST khi sai phương thức; 500 cho lỗi hệ thống. Thêm **403** để từ chối request thiếu header hoặc có nguồn không hợp lệ, trước khi mở/hủy Session.

Toàn bộ nghiệp vụ ở một logout.php, không framework, không PDO/SQL hoặc include database.php. API dùng cùng tên/thiết lập PHP Session của login.php: strict mode, only-cookies, cookie theo đường dẫn dự án, HttpOnly, SameSite=Lax, Secure khi HTTPS. API xóa toàn bộ $_SESSION, gọi session_destroy() và làm hết hạn cookie với đúng path/domain/thuộc tính. Cookie Session cũ không khôi phục được danh tính.

## Chống CSRF

- Bắt buộc header X-Requested-With; form từ website khác không tự gửi được header này.
- JavaScript khác origin muốn thêm header phải qua CORS preflight; API không mở CORS và OPTIONS trả 405.
- Khi có Origin hoặc Referer, cả hai phải khớp scheme/host/port của website. Origin null, sai cổng/host/scheme hoặc URL có userinfo bị từ chối.
- Sec-Fetch-Site nếu được gửi chỉ chấp nhận same-origin/none; cross-site/same-site bị từ chối.
- Postman không gửi Origin/Referer vẫn gọi được khi có header bắt buộc. Không đặt token hoặc Session ID vào URL.

## Frontend và nút Back

- Admin và staff có hai nút đăng xuất: sidebar và menu tài khoản. Customer có nút trong menu tài khoản. Cả ba dùng một hàm bindLogout và cùng API.
- Hộp thoại dùng kiểu modal hiện có, có đúng câu **Bạn có chắc chắn muốn đăng xuất không?** Chọn **Quay lại**, nút đóng hoặc đóng hộp thoại không gọi API và không thay đổi phiên.
- Chỉ sau khi xác nhận mới POST; các nút được khóa trong khi gửi để tránh gọi lặp. Lỗi được hiển thị bằng cơ chế textContent trong modal, có thể thử lại; không tự chuyển trang hoặc xóa Storage khi request thất bại.
- Thành công xóa khóa phiên cũ `smash-club-session-v1` trong LocalStorage và SessionStorage; nếu còn accounts mẫu thì bỏ password/password_hash/token, giữ sân, lịch đặt và dữ liệu khác. Trình duyệt chặn Storage không ngăn hủy phiên server.
- Chuyển về login.html bằng location.replace. Tín hiệu timestamp `smash-club-auth-event-v1` thông báo tab khác kiểm tra lại PHP Session, không lưu danh tính/quyền.
- pagehide ẩn nội dung sắp đưa vào cache; pageshow khi khôi phục cache kiểm tra Session trước khi hiện lại. Trang cần xác thực có phiên đã hủy chuyển login, trang công khai được dựng lại với trạng thái chưa đăng nhập. Lỗi mạng không tiếp tục hiển thị dữ liệu cache cũ.
- Mọi lời gọi nghiệp vụ mẫu vẫn lấy danh tính từ PHP Session. API phiên hiện có trả data=null sau logout. Các API nghiệp vụ cần xác thực trong tương lai vẫn phải kiểm tra logged_in/user_id tại backend; không triển khai thêm API nghiệp vụ trong nhiệm vụ này.

## File tạo mới

| File | Chức năng |
| --- | --- |
| backend/api/logout.php | Toàn bộ hủy Session/cookie và kiểm tra request chống CSRF, không MySQL. |
| postman/LOGOUT_TESTS.md | Hướng dẫn và kết quả thực tế của nhiệm vụ. |

## File chỉnh sửa

| File | Thay đổi |
| --- | --- |
| frontend/assets/js/api.js | Logout gọi PHP thật dù USE_MOCK_DATA=true; POST không body, gửi cookie và header bắt buộc; xử lý lỗi. |
| frontend/assets/js/common.js | Xác nhận chung, gọi API, chống gửi lặp, xóa thông tin xác thực cũ và chuyển login. |
| frontend/assets/js/app.js | Kiểm tra lại Session khi Back/Forward cache hoặc nhận tín hiệu logout từ tab khác. |
| 32 trang HTML dùng app.js | Chỉ đổi tham số phiên bản module thành logout-20261201 để mọi nút dùng mã mới; không thay đổi thiết kế. Danh sách ở cuối báo cáo. |
| postman/login.postman_collection.json | Collection hiện có tăng từ 15 lên 23 request; thêm logout, CSRF và kiểm tra phiên sau khi hủy. |
| AGENTS.md, README.md, backend/README.md, VERIFICATION.md | Cập nhật cấu trúc, phạm vi logout, bảo vệ Session và kết quả kiểm thử. |
| postman/LOGIN_TESTS.md | Cập nhật hướng dẫn collection và ghi chú logout nay đã có. |

Giữ nguyên byte nội dung của backend/api/login.php, backend/api/register.php, backend/config/database.php, auth.js, login.html, register.html và toàn bộ CSS. Không tạo API trùng lặp hoặc thư mục API ở gốc.

## Postman

1. Import lại **postman/login.postman_collection.json** đã cập nhật, tên collection đăng nhập và đăng xuất PHP Session.
2. Điền email/password của tài khoản active đã có; expected_role theo dữ liệu MySQL, bật Cookie Jar.
3. Chạy cả 01–23, hoặc chạy 16–23 để kiểm tra riêng logout. Request 16 đăng nhập, 17 từ chối thiếu header, 18 xác nhận phiên vẫn còn, 19 logout thành công, 20 phiên đã mất, 21 gọi logout lặp, 22 GET sai method, 23 Origin khác bị chặn.
4. Với request logout tự tạo, chọn POST, URL trên, thêm X-Requested-With: XMLHttpRequest, bỏ trống body. Không cần gửi role.
5. Kiểm tra Set-Cookie hết hạn ở request 19. Request kiểm tra phiên tiếp theo có thể cấp cookie phiên khách mới; data vẫn null, đó không phải phiên đăng nhập cũ.

Collection đã được kiểm tra JSON, endpoint và cú pháp script; chưa chạy trong ứng dụng Postman. HTTP thực tế bên dưới đã chạy trên Apache.

## Kết quả kiểm thử thực tế

| Nhóm | Kết quả |
| --- | --- |
| HTTP Apache/PHP Session | **36/36** kiểm tra đạt: 200/403/405, không body, cookie hết hạn, Session bị xóa, cookie cũ không khôi phục, logout lặp và hồi quy login/register. |
| Admin/staff/customer ở backend | Tạo ba PHP Session thử riêng có logged_in=true và role tương ứng, gọi cùng endpoint qua Apache. Cả ba bị hủy, file Session bị xóa và cookie cũ không dùng lại được. Không tạo tài khoản admin/staff hoặc sửa MySQL. |
| JavaScript/logout/Back | **16/16** nhóm đạt, gồm kiểm tra cả hai nút admin, hai nút staff, nút customer; hủy/xác nhận, lỗi, Storage, cache và tab khác. |
| Hồi quy đăng nhập/đăng ký JS | **15/15** nhóm đạt với adapter mới; không thay đổi luồng xác thực/đăng ký đã có. |
| Lỗi hệ thống/HTTPS | **4/4** kiểm tra biệt lập đạt: không đọc cấu hình DB, cookie Secure khi HTTPS, lỗi khởi tạo và lỗi hủy Session trả JSON 500 an toàn. Không ngắt dịch vụ thật. |
| Trình duyệt customer | Mở modal, hủy, tải lại vẫn giữ phiên; xác nhận logout về login.html; bấm Back về trang cần đăng nhập bị chuyển lại login. Không quan sát lỗi/cảnh báo console. |
| MySQL | Cấu trúc, số dòng và dấu vân tay toàn bộ **23** tài khoản trước/sau khớp hoàn toàn. Không INSERT/UPDATE/DELETE tài khoản trong lần này. |
| Đăng ký/đăng nhập | PHP và file cấu hình giữ nguyên; login thật vẫn 200, register kiểm tra trùng 409/dữ liệu sai 400. Không thêm chức năng khác. |
| Cú pháp/đường dẫn | PHP lint, mọi JavaScript syntax check và git diff --check đạt. Cả 32 trang dùng app.js trả HTTP 200 với module mới; 23 script Postman hợp lệ. CSS không đổi. |

## Giới hạn

- CSDL hiện có ENUM admin/customer/staff và được giữ nguyên. Tại thời điểm kiểm thử logout trước đây, login.php chỉ cho phép admin/customer; phần bổ sung staff bên dưới ghi nhận việc khắc phục giới hạn này. Logout không kiểm tra role nên hủy được cả staff Session; nhiệm vụ này không mở rộng đăng nhập hoặc sửa ENUM. Admin/staff được kiểm thử backend qua Session fixture và frontend qua kiểm thử mã dùng chung, chưa đăng nhập/đăng xuất admin hoặc staff trên trình duyệt thật trong lần này.
- Các API nghiệp vụ xác thực khác chưa được triển khai; kiểm chứng phiên đã hủy dựa vào login.php action=session, file Session bị xóa và phát lại cookie cũ bị từ chối danh tính.
- Các lỗi mạng/Storage và nhánh Back/Forward cache được kiểm thử thêm bằng mô phỏng JavaScript; Back thực tế trên trình duyệt cũng đã thử thành công. Chưa kiểm thử mọi trình duyệt hoặc HTTPS Apache thật.
- Không có lỗi logout còn quan sát được trong phạm vi kiểm thử đã thực hiện. Nếu tab đã mở mã cũ, Ctrl+F5 để nạp phiên bản module mới.

## Các trang HTML chỉ đổi phiên bản module

- `index.html`
- `frontend/admin/booking-calendar.html`
- `frontend/admin/bookings.html`
- `frontend/admin/courts.html`
- `frontend/admin/customers.html`
- `frontend/admin/dashboard.html`
- `frontend/admin/employees.html`
- `frontend/admin/invoices.html`
- `frontend/admin/payments.html`
- `frontend/admin/profile.html`
- `frontend/admin/promotions.html`
- `frontend/admin/reports.html`
- `frontend/admin/services.html`
- `frontend/admin/settings.html`
- `frontend/admin/time-slots.html`
- `frontend/customer/booking-confirmation.html`
- `frontend/customer/booking-detail.html`
- `frontend/customer/booking.html`
- `frontend/customer/contact.html`
- `frontend/customer/court-detail.html`
- `frontend/customer/courts.html`
- `frontend/customer/my-bookings.html`
- `frontend/customer/profile.html`
- `frontend/customer/services.html`
- `frontend/staff/booking-calendar.html`
- `frontend/staff/bookings.html`
- `frontend/staff/check-in.html`
- `frontend/staff/check-out.html`
- `frontend/staff/customers.html`
- `frontend/staff/dashboard.html`
- `frontend/staff/invoices.html`
- `frontend/staff/profile.html`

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
