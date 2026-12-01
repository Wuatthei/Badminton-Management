# Smash Club – Website quản lý sân cầu lông

Website chạy trực tiếp trên Apache/XAMPP. Giao diện được xây dựng theo `AGENTS.md`; đăng ký và đăng nhập đã được kết nối PHP/MySQL; đăng nhập thực hiện theo `LOGIN_TASK.md`. Toàn bộ giao diện sử dụng tiếng Việt, tiền VNĐ, thời gian 24 giờ và ngày hiển thị dd/MM/yyyy. Hình minh họa SVG được lưu cục bộ; không phụ thuộc CDN.

## Chạy dự án

1. Mở `C:\xampp\htdocs\badminton-management` bằng Visual Studio Code.
2. Bật Apache trong XAMPP. Apache của dự án dùng cổng **9000**.
3. Truy cập **http://localhost:9000/badminton-management/**.
4. Bật MySQL cổng **3307**, mở **Đăng nhập**, nhập email/mật khẩu của tài khoản đã đăng ký. Không còn đăng nhập bằng tài khoản mẫu hoặc tên vai trò.

Không cần npm, Node.js hoặc framework. Không mở HTML bằng `file://`: JavaScript ES Modules cần được phục vụ qua HTTP. Để đăng ký tài khoản, bật thêm MySQL cổng **3307**; PHP/PDO dùng cấu hình có sẵn tại `backend/config/database.php` và bảng `badminton_management.users` do bạn đã tạo. Mở **http://localhost:9000/badminton-management/register.html**. Hướng dẫn Postman, SQL kiểm chứng và kết quả kiểm thử: [postman/REGISTER_TESTS.md](postman/REGISTER_TESTS.md).

## Đăng nhập và phiên

Mở **http://localhost:9000/badminton-management/login.html** và dùng tài khoản trong bảng MySQL `users`. API hỗ trợ `admin`, `staff` và `customer`; đăng ký tiếp tục tạo `customer/active`. Không tự tạo admin hoặc thay đổi tài khoản có sẵn.

Đăng nhập dùng PHP Session với cookie HttpOnly, SameSite=Lax và Secure khi HTTPS. Mật khẩu không được lưu trong LocalStorage/SessionStorage. Vai trò được lấy từ MySQL; URL `next` và role gửi từ trình duyệt không quyết định trang đích. Admin đến `frontend/admin/dashboard.html`, staff đến `frontend/staff/dashboard.html`, customer đến `frontend/customer/courts.html`.

Checkbox ghi nhớ đăng nhập dài hạn được vô hiệu hóa; khu vực tài khoản mẫu đã bỏ. Các nút đăng xuất ở admin/staff/customer dùng một API PHP Session: xác nhận, hủy Session/cookie, xóa xác thực cũ trong Storage rồi chuyển về login. Chọn Quay lại giữ nguyên phiên. Trang trở lại bằng Back được kiểm tra phiên trước khi hiển thị lại. Khôi phục/đổi mật khẩu và backend sân/đặt sân/thanh toán chưa được triển khai.

Xem [postman/LOGIN_TESTS.md](postman/LOGIN_TESTS.md) để dùng Postman, kiểm tra PHP Session và đọc kết quả kiểm thử. Nếu trình duyệt còn giữ mã cũ, dùng Ctrl+F5 hoặc [URL có phiên bản](http://localhost:9000/badminton-management/login.html?verify=login-20261201).

## Công nghệ và cấu trúc

- HTML5, CSS3 với CSS Variables, JavaScript thuần và ES Modules.
- SVG cho icon, biểu đồ và hình minh họa sân/dịch vụ.
- LocalStorage chỉ lưu dữ liệu nghiệp vụ mẫu; trạng thái đăng nhập được quản lý ở máy chủ bằng PHP Session.
- Đăng ký/đăng nhập/đăng xuất gọi PHP thật qua Fetch; dữ liệu nghiệp vụ khác vẫn là mẫu.

```text
badminton-management/
├── AGENTS.md                         # Yêu cầu frontend và quy định backend hiện hành
├── index.html                        # Trang chủ khách hàng
├── login.html
├── register.html
├── forgot-password.html
├── frontend/
│   ├── admin/                        # 14 trang quản trị
│   ├── staff/                        # 8 trang vận hành
│   ├── customer/                     # 9 trang khách hàng
│   └── assets/
│       ├── css/                      # 9 file CSS, gồm responsive và CSS Print
│       ├── js/
│       │   ├── config.js             # Cấu hình chung
│       │   ├── api.js                # Adapter Mock/Fetch
│       │   ├── mock-data.js          # Dữ liệu liên kết theo ngày khởi tạo
│       │   ├── mock-service.js       # Truy xuất dữ liệu và nghiệp vụ
│       │   ├── common.js             # Modal, toast, định dạng, layout
│       │   ├── app.js                # Điều phối trang và guard vai trò
│       │   ├── auth.js
│       │   ├── profile.js
│       │   ├── admin/                # Dashboard, CRUD, lịch, hóa đơn, báo cáo
│       │   ├── staff/                # Nhận/trả sân
│       │   └── customer/             # Trang dịch vụ và đặt sân 7 bước
│       ├── images/                   # 10 SVG minh họa cục bộ
│       ├── icons/                    # Favicon SVG
│       └── fonts/                    # Dùng font hệ thống hỗ trợ tiếng Việt
├── backend/
│   ├── api/
│   │   ├── register.php              # API đăng ký khách hàng
│   │   ├── login.php                 # Đăng nhập và đọc PHP Session
│   │   ├── logout.php                # Hủy PHP Session, cookie và kiểm tra CSRF
│   │   └── test_connection.php       # Công cụ kiểm tra kết nối có sẵn
│   ├── config/
│   │   └── database.php              # Kết nối PDO dùng chung, giữ nguyên
│   └── README.md                     # Cấu trúc và hướng dẫn backend
├── database/                         # Giữ nguyên; không có migration hoặc SQL tạo bảng mới
└── postman/                          # Collection đăng ký và hướng dẫn kiểm thử
```

## Chức năng đã triển khai

**Dùng chung:** đăng nhập admin/staff/customer bằng MySQL, đăng xuất chung cho admin/staff/customer, ẩn/hiện mật khẩu, đăng ký khách hàng, kiểm tra biểu mẫu, quên mật khẩu mô phỏng, đổi mật khẩu mẫu, chỉnh sửa hồ sơ và ảnh. Menu, modal xác nhận, toast, loading/error/empty state, tìm kiếm, lọc, sắp xếp và phân trang.

**Admin:** dashboard từ dữ liệu thật trong kho mẫu; quản lý sân, quy tắc giá theo sân/ngày/giờ, khách hàng, nhân viên, dịch vụ/tồn kho, khuyến mãi. Quản lý đặt sân, xem lịch Timeline 06:00–23:00, chuyển ngày, tạo đơn từ ô trống, xem/sửa/hủy/xác nhận đơn. Hóa đơn, in hóa đơn bằng CSS Print, thanh toán tiền mặt/chuyển khoản mô phỏng. Báo cáo theo khoảng ngày, nhóm ngày/tháng/năm, doanh thu sân/dịch vụ, công suất, tỷ lệ hủy, khách hàng/dịch vụ/khung giờ nổi bật, xuất CSV UTF-8. Cài đặt tên, logo, liên hệ, giờ mở cửa, chính sách và thông tin thanh toán.

**Staff:** dashboard vận hành, lịch, đặt sân, khách hàng, xác nhận/nhận sân, thêm dịch vụ trong khi chơi, trả sân và tự lập hóa đơn, xác nhận thanh toán, thông tin cá nhân. Menu không hiển thị quản lý nhân viên, cài đặt hệ thống hay báo cáo tài chính tổng thể.

**Customer:** trang chủ, sân dạng card, tìm/lọc/sắp xếp, chi tiết với thư viện ảnh và giờ trống, bảng giá, dịch vụ, đặt sân theo 7 bước, tạm tính tự động, khuyến mãi, chọn cách thanh toán, xác nhận, lịch sử, chi tiết và hủy theo điều kiện, hồ sơ, liên hệ và vị trí minh họa.

## Quy tắc nghiệp vụ mẫu

- Các lượt đặt dùng giờ nguyên tiếng, ít nhất 1 giờ, trong 06:00–23:00 và giờ hoạt động hiện tại của cơ sở. Không đặt ngày trong quá khứ.
- Kiểm tra trùng lịch theo sân, ngày và khoảng `[bắt đầu, kết thúc)`. Hai đơn liền kề được phép. Đơn đã hủy không giữ chỗ.
- Giá được tính từng giờ. Quy tắc riêng của sân ưu tiên hơn quy tắc chung. Quy tắc chung cộng chênh lệch giá cơ bản của sân so với sân chuẩn 80.000 ₫.
- Mã **CHAO10** giảm 10% tiền sân trong thời gian áp dụng mẫu. Cả giảm phần trăm và số tiền cố định được giới hạn trong tiền sân; dịch vụ không bị giảm âm.
- Giữ số lượng dịch vụ khi đặt; điều chỉnh tồn kho khi sửa hoặc thêm dịch vụ; hoàn tồn khi hủy. Giá dịch vụ đã thêm được giữ trong hóa đơn.
- Trạng thái: Chờ xác nhận → Đã xác nhận → Đang sử dụng → Đã hoàn thành. Chỉ đơn chờ/đã xác nhận và chưa lập hóa đơn được hủy/sửa. Không nhận sân nếu lượt trước của sân đó chưa trả.
- Khách hàng chỉ xem đơn của mình và chỉ hủy trước giờ chơi ít nhất 2 giờ. Không sửa trực tiếp lịch; hủy rồi đặt lại khi đủ điều kiện.
- Trả sân tự lập hóa đơn. Một đơn chỉ có một hóa đơn. Sau khi lập hóa đơn không đổi lịch, dịch vụ hoặc hủy đơn. Thanh toán một lần, đồng bộ trạng thái hóa đơn và đặt sân. Chưa triển khai hoàn tiền.
- Không xóa sân/dịch vụ đã được tham chiếu trong lịch sử. Có thể ngừng hoạt động. Khóa hồ sơ khách hàng/nhân viên cũng ngăn tài khoản liên kết đăng nhập.
- Doanh thu tính theo ngày thanh toán; lượt đặt/công suất theo ngày sử dụng. Công suất sử dụng số sân hoạt động và giờ mở cửa hiện tại, không phải lịch sử thay đổi cấu hình.

## Dữ liệu và khôi phục

**Đăng ký, đăng nhập và kiểm tra phiên** sử dụng PHP/MySQL thật. Dữ liệu sân, lịch đặt, hóa đơn và các nghiệp vụ còn lại sử dụng **Mock Data**. Không có gửi email, tin nhắn, chuyển tiền hay liên hệ thật.

Khóa dữ liệu nghiệp vụ mẫu là `smash-club-data-v1`. Khóa phiên cũ `smash-club-session-v1` không còn được dùng để xác thực hoặc phân quyền. PHP Session được dùng chung giữa các tab cùng origin; bộ nhớ trình duyệt không quyết định danh tính. Dữ liệu mẫu vẫn tách biệt khi đổi hostname hoặc cổng.

Khôi phục bằng tài khoản Admin → **Cài đặt hệ thống → Khôi phục dữ liệu mẫu** và xác nhận. Hoặc xóa hai khóa trên trong Developer Tools → Application → Storage rồi tải lại. Việc khôi phục chỉ thay thế tài khoản, ảnh và giao dịch mẫu trong trình duyệt; không tác động đến tài khoản đã đăng ký trong MySQL. Dữ liệu mới có ngày tương đối so với ngày khởi tạo; sau nhiều ngày có thể khôi phục để lịch mẫu luôn sát hôm nay.

Trình duyệt chặn LocalStorage sẽ chỉ giữ dữ liệu trong bộ nhớ trang và thông báo giới hạn; khi đó không thể bảo đảm duy trì sau tải lại. Dung lượng ảnh tối đa 600 KB/ảnh. Nếu trình duyệt hết dung lượng, dữ liệu mới cũng có thể không được duy trì.

## Cấu trúc backend và tích hợp PHP sau này

Tất cả API PHP nằm trong `backend/api/`, mỗi API một file; cấu hình nằm trong `backend/config/` và dùng chung `backend/config/database.php`. Không tạo thư mục API ở gốc hoặc bản API trùng lặp. Endpoint đăng ký: **http://localhost:9000/badminton-management/backend/api/register.php**.

Các trang gọi `request(action, payload)` trong `api.js`; không truy cập LocalStorage để xử lý nghiệp vụ. Riêng `register`, `login`, `session` và `logout` luôn gọi PHP thật, kể cả khi `USE_MOCK_DATA=true`. Đọc phiên dùng POST `backend/api/login.php` với `{ "action": "session" }`, trả người dùng hiện tại hoặc `null`; không tạo thêm API phiên. Không đổi cấu hình chung để tránh ảnh hưởng những chức năng chưa có backend. Chuyển `CONFIG.USE_MOCK_DATA` sang `false` sau khi Backend đã sẵn sàng, và cập nhật `API_BASE_URL`.

Adapter hiện chuẩn bị các file độc lập: `system/bootstrap.php`, `bookings/quote.php`, `bookings/save.php`, `bookings/change_status.php`, `bookings/update_services.php`, `invoices/create.php`, `payments/create.php`, cùng các file `create.php`, `update.php`, `delete.php` theo từng nhóm dữ liệu.

Request hiện là POST JSON; response thống nhất:

```json
{ "success": true, "data": {}, "message": "Thành công" }
```

Lỗi dùng mã HTTP phù hợp và `{ "success": false, "message": "Mô tả lỗi" }`. Endpoint bootstrap trả dữ liệu giống kết quả `MockService.execute('read')`, được lọc theo vai trò. Chế độ `action=session` của login.php trả tài khoản hiện tại hoặc `null`. Nếu muốn dùng GET cho đọc và `get_all.php`/`get_by_id.php`, chỉ đổi adapter, không phải viết lại giao diện.

Các API nghiệp vụ tương lai phải kiểm tra PHP Session và phân quyền tại máy chủ, kiểm tra dữ liệu, CSRF, giao dịch để chống trùng lịch/thanh toán và tính lại giá. Điều hướng/guard trên HTML hiện tại hỗ trợ giao diện; không thay thế kiểm tra quyền tại API nghiệp vụ. Không còn dùng mật khẩu mẫu trong trình duyệt để đăng nhập.

## Kiểm tra và giới hạn

Các kiểm tra nghiệp vụ bao gồm quyền ba vai trò, giá theo giờ, khuyến mãi, tồn kho/hoàn tồn, trùng lịch, lịch liền kề, CRUD, đăng ký/đổi mật khẩu, lập hóa đơn một lần và chống thanh toán lặp. JavaScript đã được kiểm tra cú pháp. Kết quả kiểm tra trình duyệt và responsive được ghi trong `VERIFICATION.md`.

Ngoài backend đăng ký/đăng nhập/đăng xuất đã hoàn thành, chưa triển khai: backend cho các nghiệp vụ khác, ghi nhớ đăng nhập dài hạn, gửi email thật, khôi phục mật khẩu thật, cổng thanh toán, hoàn tiền, bản đồ trực tuyến, đặt định kỳ, khung giờ nửa tiếng hoặc đồng bộ nhiều thiết bị. Biểu đồ và hóa đơn lấy dữ liệu mô phỏng. Font dùng Segoe UI/Arial sẵn có trên máy. Cần kiểm tra thực tế trên các trình duyệt/thiết bị và máy in đích trước khi dùng trong môi trường thật.

## Đăng xuất

POST **http://localhost:9000/badminton-management/backend/api/logout.php**, header **X-Requested-With: XMLHttpRequest**, không cần body. Frontend tự gửi cookie cùng origin. API kiểm tra nguồn khi có Origin/Referer/Sec-Fetch-Site; không cần PDO/MySQL. GET trả 405, nguồn không hợp lệ trả 403, lỗi hệ thống trả 500.

Xem [postman/LOGOUT_TESTS.md](postman/LOGOUT_TESTS.md). Collection đăng nhập hiện có đã được bổ sung thành 23 request để kiểm tra cả logout và phiên sau khi hủy. CSDL hiện có ENUM admin/customer/staff. Đăng nhập đã hỗ trợ cả ba vai trò và staff được chuyển tới dashboard nhân viên. Logout tiếp tục dùng chung API, không phụ thuộc role. Không thay đổi MySQL.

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
