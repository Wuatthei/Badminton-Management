# Smash Club – Website quản lý sân cầu lông

Frontend chạy trực tiếp trên Apache/XAMPP, xây dựng theo `AGENTS.md` ở thư mục gốc. Toàn bộ giao diện sử dụng tiếng Việt, tiền VNĐ, thời gian 24 giờ và ngày hiển thị dd/MM/yyyy. Hình minh họa SVG được lưu cục bộ; không phụ thuộc CDN.

## Chạy dự án

1. Mở `C:\xampp\htdocs\badminton-management` bằng Visual Studio Code.
2. Bật Apache trong XAMPP. Apache của dự án dùng cổng **9000**.
3. Truy cập **http://localhost:9000/badminton-management/**.
4. Chọn **Đăng nhập**, chọn một tài khoản mẫu để tự điền rồi bấm **Đăng nhập**.

Không cần npm, Node.js, framework, PHP hay MySQL để chạy website. Không mở HTML bằng `file://`: JavaScript ES Modules cần được phục vụ qua HTTP. MySQL cổng 3307 là định hướng tương lai và không được sử dụng trong giai đoạn này.

## Tài khoản thử nghiệm

| Vai trò | Email / tên đăng nhập | Mật khẩu | Trang sau đăng nhập |
| --- | --- | --- | --- |
| Quản trị viên | admin@example.com / admin | Admin123 | frontend/admin/dashboard.html |
| Nhân viên | staff@example.com / staff | Staff123 | frontend/staff/dashboard.html |
| Khách hàng | customer@example.com / customer | Customer123 | frontend/customer/courts.html |

Các tài khoản, họ tên, số điện thoại, địa chỉ và giao dịch đều là dữ liệu giả lập. Không nhập thông tin nhạy cảm hoặc mật khẩu thật. Tài khoản mới đăng ký có vai trò khách hàng. Hồ sơ nhân viên mới tạo không tự sinh tài khoản đăng nhập; tài khoản mẫu nhân viên liên kết NV001.

## Công nghệ và cấu trúc

- HTML5, CSS3 với CSS Variables, JavaScript thuần và ES Modules.
- SVG cho icon, biểu đồ và hình minh họa sân/dịch vụ.
- LocalStorage cho dữ liệu mẫu; SessionStorage cho phiên thông thường. Chọn “Ghi nhớ đăng nhập” để lưu phiên vào LocalStorage.
- Fetch API đã có lớp chuẩn bị tích hợp, chưa gọi API thật.

```text
badminton-management/
├── AGENTS.md                         # Yêu cầu gốc, giữ nguyên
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
├── backend/README.md                 # Chỉ dự trù, không có PHP/API
├── database/                         # Thư mục có sẵn, chưa tạo cơ sở dữ liệu
└── postman/                          # Thư mục có sẵn, dành cho giai đoạn sau
```

## Chức năng đã triển khai

**Dùng chung:** đăng nhập ba vai trò, ghi nhớ phiên, ẩn/hiện mật khẩu, đăng ký khách hàng, kiểm tra biểu mẫu, quên mật khẩu mô phỏng, đổi mật khẩu mẫu, chỉnh sửa hồ sơ và ảnh. Menu, modal xác nhận, toast, loading/error/empty state, tìm kiếm, lọc, sắp xếp và phân trang.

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

Toàn bộ chức năng sử dụng **Mock Data**. Không có gửi email, tin nhắn, chuyển tiền hay liên hệ thật.

Khóa dữ liệu: `smash-club-data-v1`. Khóa phiên: `smash-club-session-v1`. Dữ liệu được dùng chung giữa Admin, Staff và Customer trên **cùng trình duyệt và cùng origin** (`http://localhost:9000`). `127.0.0.1`, HTTPS hoặc cổng khác tạo vùng dữ liệu khác. Tab khác cùng origin tự tải lại khi dữ liệu chung thay đổi. Phiên không ghi nhớ thuộc từng tab.

Khôi phục bằng tài khoản Admin → **Cài đặt hệ thống → Khôi phục dữ liệu mẫu** và xác nhận. Hoặc xóa hai khóa trên trong Developer Tools → Application → Storage rồi tải lại. Việc khôi phục thay thế cả tài khoản đăng ký, ảnh và giao dịch mẫu. Dữ liệu mới có ngày tương đối so với ngày khởi tạo; sau nhiều ngày có thể khôi phục để lịch mẫu luôn sát hôm nay.

Trình duyệt chặn LocalStorage sẽ chỉ giữ dữ liệu trong bộ nhớ trang và thông báo giới hạn; khi đó không thể bảo đảm duy trì sau tải lại. Dung lượng ảnh tối đa 600 KB/ảnh. Nếu trình duyệt hết dung lượng, dữ liệu mới cũng có thể không được duy trì.

## Tích hợp PHP sau này

Các trang gọi `request(action, payload)` trong `api.js`; không truy cập LocalStorage để xử lý nghiệp vụ. Chuyển `CONFIG.USE_MOCK_DATA` sang `false` sau khi Backend đã sẵn sàng, và cập nhật `API_BASE_URL`.

Adapter hiện chuẩn bị các file độc lập: `auth/login.php`, `auth/register.php`, `auth/session.php`, `system/bootstrap.php`, `bookings/quote.php`, `bookings/save.php`, `bookings/change_status.php`, `bookings/update_services.php`, `invoices/create.php`, `payments/create.php`, cùng các file `create.php`, `update.php`, `delete.php` theo từng nhóm dữ liệu.

Request hiện là POST JSON; response thống nhất:

```json
{ "success": true, "data": {}, "message": "Thành công" }
```

Lỗi dùng mã HTTP phù hợp và `{ "success": false, "message": "Mô tả lỗi" }`. Endpoint bootstrap trả dữ liệu giống kết quả `MockService.execute('read')`, được lọc theo vai trò. Endpoint session trả tài khoản hiện tại hoặc `null`. Nếu muốn dùng GET cho đọc và `get_all.php`/`get_by_id.php`, chỉ đổi adapter, không phải viết lại giao diện.

Backend tương lai phải xác thực và phân quyền phía server, dùng session an toàn, hash mật khẩu, kiểm tra dữ liệu, CSRF, giao dịch cơ sở dữ liệu để chống trùng lịch/thanh toán đồng thời và tính lại giá trên server. Phân quyền JavaScript và mật khẩu mẫu trong LocalStorage **chỉ phục vụ giao diện**, không phải cơ chế bảo mật thực tế.

## Kiểm tra và giới hạn

Các kiểm tra nghiệp vụ bao gồm quyền ba vai trò, giá theo giờ, khuyến mãi, tồn kho/hoàn tồn, trùng lịch, lịch liền kề, CRUD, đăng ký/đổi mật khẩu, lập hóa đơn một lần và chống thanh toán lặp. JavaScript đã được kiểm tra cú pháp. Kết quả kiểm tra trình duyệt và responsive được ghi trong `VERIFICATION.md`.

Chưa triển khai: Backend PHP, API thật, MySQL, gửi email thật, khôi phục mật khẩu thật, cổng thanh toán, hoàn tiền, bản đồ trực tuyến, đặt định kỳ, khung giờ nửa tiếng hoặc đồng bộ nhiều thiết bị. Biểu đồ và hóa đơn lấy dữ liệu mô phỏng. Font dùng Segoe UI/Arial sẵn có trên máy. Cần kiểm tra thực tế trên các trình duyệt/thiết bị và máy in đích trước khi dùng trong môi trường thật.
