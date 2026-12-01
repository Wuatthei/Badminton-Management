# Quy định backend hiện hành

Các quy định sau áp dụng từ bây giờ cho mọi nhiệm vụ phát triển API:

- Tất cả API PHP phải nằm trong thư mục `backend/api/`.
- Mỗi API được viết trong một file PHP riêng biệt; không tạo API trùng lặp.
- Tất cả file cấu hình backend phải nằm trong `backend/config/`.
- Sử dụng chung duy nhất `backend/config/database.php` để kết nối MySQL bằng PDO.
- Tuyệt đối không tạo thư mục `api` ở thư mục gốc của dự án.
- Tuân thủ cấu trúc hiện tại; không tự ý thay đổi giao diện hoặc cấu trúc cơ sở dữ liệu.
- API đăng ký duy nhất là `backend/api/register.php`, dùng `require_once __DIR__ . '/../config/database.php';`.
- Endpoint đăng ký: `http://localhost:9000/badminton-management/backend/api/register.php`.
- API đăng nhập duy nhất là `backend/api/login.php`, dùng chung `backend/config/database.php`.
- Đăng nhập xác thực email/mật khẩu trong MySQL bằng PDO/password_verify và quản lý bằng PHP Session. Không xác thực bằng tài khoản mẫu hoặc role trong LocalStorage.
- Đăng nhập hỗ trợ admin/staff/customer theo role thực tế trong MySQL. Staff chuyển tới frontend/staff/dashboard.html; không hardcode email/mật khẩu, không cho client chọn quyền và không sửa tài khoản hoặc ENUM để điều hướng.
- PHP Session dùng cookie HttpOnly, SameSite=Lax, Secure khi thực sự chạy HTTPS; tạo lại Session ID sau đăng nhập thành công.
- API đăng xuất duy nhất là `backend/api/logout.php`, POST, dùng chung cơ chế PHP Session. Không ràng buộc role khi hủy phiên: admin/staff/customer dùng cùng API, không mở rộng ENUM hay thay đổi đăng nhập.
- Logout không truy vấn MySQL hoặc nạp cấu hình PDO; phải xóa toàn bộ Session, hủy phiên và làm hết hạn cookie với đúng path/thuộc tính.
- Logout yêu cầu X-Requested-With: XMLHttpRequest; kiểm tra Origin/Referer/Sec-Fetch-Site khi có, không mở wildcard CORS. Request nguồn sai trả 403 trước khi đụng đến Session.
- Các nút logout dùng xác nhận chung; chỉ xóa xác thực trong Storage/chuyển login sau khi API thành công. Trang khôi phục bằng Back/Forward cache phải kiểm tra lại Session.
- Chỉ triển khai nghiệp vụ được người dùng yêu cầu; hiện có đăng ký, đăng nhập/đọc phiên, đăng xuất và công cụ kiểm tra kết nối. Chưa triển khai quên hoặc đổi mật khẩu backend.

Phần bên dưới ghi lại yêu cầu của giai đoạn frontend ban đầu. Các câu chỉ làm frontend hoặc chưa tạo PHP trong phần đó mô tả giai đoạn cũ; với nhiệm vụ backend được người dùng giao, áp dụng các quy định hiện hành ở trên.

---

# PROMPT: XÂY DỰNG FRONTEND WEBSITE QUẢN LÝ SÂN CẦU LÔNG

## 1. Giới thiệu dự án

Tôi đang phát triển dự án Website quản lý sân cầu lông (Badminton Court Management System). Website phục vụ việc quản lý sân cầu lông, lịch đặt sân, khách hàng, nhân viên, dịch vụ, hóa đơn, thanh toán và thống kê doanh thu.

Bạn hãy đóng vai trò là một Senior Frontend Developer kiêm UI/UX Designer để trực tiếp xây dựng dự án trong thư mục làm việc hiện tại.

Trong giai đoạn này, tôi chỉ muốn xây dựng toàn bộ giao diện Frontend, chưa triển khai Backend và chưa kết nối cơ sở dữ liệu.

## 2. Công nghệ sử dụng

Công nghệ của toàn bộ dự án được định hướng như sau:

- Frontend: HTML5, CSS3 thuần.
- JavaScript: Vanilla JavaScript.
- Kết nối Frontend với Backend sau này: Fetch API và JSON.
- Backend: PHP thuần (Pure PHP).
- Database: MySQL.
- Môi trường phát triển: XAMPP.
- Apache HTTP Port: 9000.
- Apache HTTPS Port: 443.
- MySQL Port: 3307.
- Công cụ kiểm thử API: Postman.
- Công cụ lập trình: Visual Studio Code.

Yêu cầu bắt buộc:

- Không sử dụng ReactJS, VueJS hoặc Angular.
- Không sử dụng Laravel hoặc các PHP Framework khác.
- Không sử dụng Bootstrap hoặc Tailwind CSS.
- Không sử dụng Node.js để chạy dự án.
- Không yêu cầu npm install.
- Không xây dựng Backend trong giai đoạn này.
- Không tạo cơ sở dữ liệu MySQL.
- Không tạo các API PHP trong giai đoạn này.
- Không cần cài đặt thêm môi trường phức tạp.
- Website phải có thể chạy trực tiếp thông qua Apache của XAMPP.

Trong tương lai, mỗi API Backend sẽ được viết trong một file PHP riêng biệt. Tôi sẽ tự tạo các bảng dữ liệu trên MySQL và sử dụng Postman để kiểm thử từng API.

Vì vậy, hãy thiết kế Frontend sao cho dễ dàng tích hợp với các API PHP độc lập trong tương lai.

## 3. Đối tượng sử dụng hệ thống

Website bao gồm 3 nhóm người dùng chính:

### 3.1. Quản trị viên (Admin)

Là chủ sân cầu lông, có quyền quản lý toàn bộ hoạt động của hệ thống, bao gồm sân, lịch đặt sân, khách hàng, nhân viên, dịch vụ, hóa đơn, doanh thu và cấu hình hệ thống.

### 3.2. Nhân viên (Staff)

Là người trực tiếp vận hành sân cầu lông, có thể quản lý lịch đặt sân, tiếp nhận khách hàng, xác nhận đặt sân, nhận sân, trả sân, lập hóa đơn và thanh toán.

### 3.3. Khách hàng (Customer)

Là người sử dụng dịch vụ sân cầu lông, có thể xem thông tin sân, tra cứu khung giờ trống, đặt sân trực tuyến, xem lịch sử đặt sân và quản lý thông tin cá nhân.

## 4. Cấu trúc thư mục dự án

Hãy xây dựng cấu trúc thư mục rõ ràng, dễ hiểu, phù hợp với sinh viên Công nghệ thông tin và thuận tiện bảo trì.

Cấu trúc đề xuất:

```text
badminton-management/
│
├── index.html
├── login.html
├── register.html
├── forgot-password.html
│
├── frontend/
│   ├── admin/
│   │   ├── dashboard.html
│   │   ├── courts.html
│   │   ├── time-slots.html
│   │   ├── bookings.html
│   │   ├── booking-calendar.html
│   │   ├── customers.html
│   │   ├── employees.html
│   │   ├── services.html
│   │   ├── invoices.html
│   │   ├── payments.html
│   │   ├── promotions.html
│   │   ├── reports.html
│   │   ├── profile.html
│   │   └── settings.html
│   │
│   ├── staff/
│   │   ├── dashboard.html
│   │   ├── bookings.html
│   │   ├── booking-calendar.html
│   │   ├── customers.html
│   │   ├── check-in.html
│   │   ├── check-out.html
│   │   ├── invoices.html
│   │   └── profile.html
│   │
│   ├── customer/
│   │   ├── courts.html
│   │   ├── court-detail.html
│   │   ├── booking.html
│   │   ├── booking-confirmation.html
│   │   ├── my-bookings.html
│   │   ├── booking-detail.html
│   │   ├── services.html
│   │   ├── profile.html
│   │   └── contact.html
│   │
│   └── assets/
│       ├── css/
│       │   ├── reset.css
│       │   ├── variables.css
│       │   ├── common.css
│       │   ├── components.css
│       │   ├── auth.css
│       │   ├── admin.css
│       │   ├── staff.css
│       │   ├── customer.css
│       │   └── responsive.css
│       │
│       ├── js/
│       │   ├── config.js
│       │   ├── api.js
│       │   ├── common.js
│       │   ├── auth.js
│       │   ├── mock-data.js
│       │   ├── mock-service.js
│       │   ├── admin/
│       │   ├── staff/
│       │   └── customer/
│       │
│       ├── images/
│       ├── icons/
│       └── fonts/
│
├── backend/
│   ├── api/
│   │   ├── register.php
│   │   ├── login.php
│   │   ├── logout.php
│   │   └── test_connection.php
│   ├── config/
│   │   └── database.php
│   └── README.md
│
└── README.md
```

Có thể điều chỉnh cấu trúc nếu cần thiết, nhưng phải đảm bảo đơn giản, dễ hiểu và không làm dự án trở nên phức tạp.

Thư mục backend chỉ dùng để dự trù cho giai đoạn sau, tuyệt đối chưa triển khai PHP.

## 5. Yêu cầu thiết kế UI/UX

Thiết kế website theo phong cách hiện đại, chuyên nghiệp, phù hợp với lĩnh vực thể thao và quản lý sân cầu lông.

### 5.1. Màu sắc chủ đạo

- Xanh lá đậm: #15803D.
- Xanh lá chính: #22C55E.
- Xanh lá nhạt: #DCFCE7.
- Nền sáng: #F8FAFC.
- Trắng: #FFFFFF.
- Chữ chính: #1E293B.
- Chữ phụ: #64748B.
- Màu cảnh báo: #F59E0B.
- Màu lỗi: #EF4444.

Sử dụng CSS Variables để quản lý màu sắc, khoảng cách, kích thước chữ, border radius và shadow.

### 5.2. Phong cách giao diện

- Modern Dashboard.
- Giao diện sạch sẽ, trực quan.
- Bố cục rõ ràng.
- Sử dụng icon SVG phù hợp.
- Card có bo góc nhẹ.
- Hiệu ứng hover và transition mượt mà.
- Hạn chế hiệu ứng không cần thiết.
- Font chữ dễ đọc và hỗ trợ tiếng Việt.
- Toàn bộ nội dung giao diện sử dụng tiếng Việt.
- Tên biến, hàm, file và class CSS sử dụng tiếng Anh.
- Định dạng tiền tệ VNĐ.
- Ngày tháng hiển thị theo định dạng dd/MM/yyyy.
- Thời gian hiển thị theo định dạng 24 giờ.

### 5.3. Responsive Design

Website phải hiển thị tốt trên:

- Máy tính để bàn.
- Laptop.
- Tablet.
- Điện thoại di động.

Sidebar có thể thu gọn trên màn hình nhỏ. Các bảng dữ liệu phải có khả năng cuộn ngang khi cần thiết.

## 6. Xây dựng giao diện chung

### 6.1. Trang đăng nhập

Bao gồm:

- Logo website.
- Tên hệ thống.
- Email hoặc tên đăng nhập.
- Mật khẩu.
- Hiển thị hoặc ẩn mật khẩu.
- Ghi nhớ đăng nhập.
- Quên mật khẩu.
- Nút đăng nhập.
- Liên kết đăng ký tài khoản khách hàng.
- Kiểm tra dữ liệu nhập bằng JavaScript.
- Hiển thị thông báo lỗi.

Tạo tài khoản mẫu cho Admin, Staff và Customer để có thể trải nghiệm giao diện mà không cần Backend.

### 6.2. Trang đăng ký

Bao gồm:

- Họ và tên.
- Số điện thoại.
- Email.
- Mật khẩu.
- Xác nhận mật khẩu.
- Đồng ý điều khoản sử dụng.
- Nút đăng ký.
- Liên kết quay lại đăng nhập.

### 6.3. Trang quên mật khẩu

Bao gồm giao diện nhập email, xác nhận yêu cầu và thông báo mô phỏng gửi yêu cầu đặt lại mật khẩu.

Không thực hiện gửi email thật.

## 7. Xây dựng giao diện Admin

### 7.1. Bố cục quản trị

Thiết kế layout quản trị bao gồm:

**Sidebar:**

- Tổng quan.
- Quản lý sân cầu lông.
- Quản lý khung giờ.
- Quản lý đặt sân.
- Lịch đặt sân.
- Quản lý khách hàng.
- Quản lý nhân viên.
- Quản lý dịch vụ.
- Quản lý hóa đơn.
- Quản lý thanh toán.
- Quản lý khuyến mãi.
- Báo cáo và thống kê.
- Cài đặt hệ thống.
- Đăng xuất.

**Header:**

- Nút thu gọn Sidebar.
- Breadcrumb.
- Ô tìm kiếm.
- Thông báo.
- Ảnh đại diện.
- Menu tài khoản cá nhân.

Sidebar và Header phải đồng nhất trên toàn bộ các trang quản trị.

### 7.2. Trang Dashboard

Hiển thị các thông tin tổng quan:

- Tổng số sân cầu lông.
- Số sân đang sử dụng.
- Số sân còn trống.
- Số lượt đặt sân hôm nay.
- Số khách hàng.
- Doanh thu hôm nay.
- Doanh thu tháng hiện tại.
- Biểu đồ doanh thu theo ngày.
- Biểu đồ tỷ lệ sử dụng sân.
- Danh sách lịch đặt sân gần nhất.
- Danh sách sân đang hoạt động.
- Các thao tác nhanh.

Sử dụng CSS, SVG hoặc Canvas để xây dựng biểu đồ.

### 7.3. Quản lý sân cầu lông

Hiển thị danh sách sân với các thông tin:

- Mã sân.
- Tên sân.
- Hình ảnh.
- Loại sân.
- Giá thuê cơ bản.
- Mô tả.
- Trạng thái.
- Thao tác.

Các trạng thái gồm:

- Đang hoạt động.
- Ngừng hoạt động.
- Đang bảo trì.

Chức năng giao diện:

- Thêm sân.
- Xem chi tiết sân.
- Chỉnh sửa thông tin sân.
- Xóa sân.
- Tìm kiếm.
- Lọc theo trạng thái.
- Phân trang.
- Modal xác nhận xóa.

### 7.4. Quản lý khung giờ và giá thuê

Hiển thị:

- Mã khung giờ.
- Sân áp dụng.
- Giờ bắt đầu.
- Giờ kết thúc.
- Loại ngày áp dụng.
- Giá thuê.
- Trạng thái.

Cho phép thiết lập giá thuê khác nhau theo giờ cao điểm, giờ thấp điểm, ngày thường và cuối tuần.

### 7.5. Quản lý đặt sân

Hiển thị:

- Mã đặt sân.
- Tên khách hàng.
- Số điện thoại.
- Tên sân.
- Ngày đặt.
- Ngày sử dụng.
- Giờ bắt đầu.
- Giờ kết thúc.
- Tổng tiền.
- Trạng thái đặt sân.
- Trạng thái thanh toán.
- Thao tác.

Các trạng thái đặt sân:

- Chờ xác nhận.
- Đã xác nhận.
- Đang sử dụng.
- Đã hoàn thành.
- Đã hủy.

Chức năng giao diện:

- Tạo đơn đặt sân.
- Xác nhận đặt sân.
- Chỉnh sửa đơn đặt sân.
- Xem chi tiết.
- Hủy đặt sân.
- Tìm kiếm.
- Lọc theo sân, ngày và trạng thái.

### 7.6. Lịch đặt sân

Đây là chức năng quan trọng nhất của website.

Thiết kế giao diện lịch đặt sân dạng Timeline hoặc Calendar.

Yêu cầu:

- Hiển thị danh sách sân theo hàng.
- Hiển thị khung giờ từ 06:00 đến 23:00 theo cột.
- Có thể chọn ngày cần xem.
- Có nút chuyển ngày trước và ngày sau.
- Có nút quay về ngày hôm nay.
- Hiển thị rõ các khung giờ đã đặt và còn trống.
- Hiển thị thông tin khách hàng trong khung giờ đã đặt.
- Khi nhấn vào khung giờ trống, mở modal tạo lịch đặt sân.
- Khi nhấn vào khung giờ đã đặt, mở modal xem chi tiết.
- Mô phỏng kiểm tra trùng lịch bằng JavaScript.

Quy ước màu sắc:

- Trắng hoặc xám nhạt: Còn trống.
- Vàng: Chờ xác nhận.
- Xanh dương: Đã xác nhận.
- Xanh lá: Đang sử dụng.
- Xám đậm: Đã hoàn thành.
- Đỏ nhạt: Bảo trì hoặc không khả dụng.

### 7.7. Quản lý khách hàng

Hiển thị:

- Mã khách hàng.
- Họ và tên.
- Số điện thoại.
- Email.
- Ngày đăng ký.
- Số lượt đặt sân.
- Tổng chi tiêu.
- Trạng thái tài khoản.

Có giao diện thêm, sửa, xem chi tiết, tìm kiếm và khóa tài khoản khách hàng.

### 7.8. Quản lý nhân viên

Hiển thị:

- Mã nhân viên.
- Họ và tên.
- Số điện thoại.
- Email.
- Chức vụ.
- Ngày vào làm.
- Trạng thái làm việc.

Có giao diện thêm, sửa, xem chi tiết và ngừng hoạt động tài khoản nhân viên.

### 7.9. Quản lý dịch vụ

Các dịch vụ mẫu:

- Cho thuê vợt cầu lông.
- Bán cầu lông.
- Nước suối.
- Nước thể thao.
- Cho thuê giày.
- Khăn lạnh.

Hiển thị mã dịch vụ, tên dịch vụ, hình ảnh, loại dịch vụ, đơn giá, số lượng và trạng thái.

Có giao diện thêm, sửa, xóa và tìm kiếm dịch vụ.

### 7.10. Quản lý hóa đơn

Hiển thị:

- Mã hóa đơn.
- Mã đặt sân.
- Khách hàng.
- Tiền thuê sân.
- Tiền dịch vụ.
- Tiền giảm giá.
- Tổng thanh toán.
- Ngày lập.
- Nhân viên lập hóa đơn.
- Trạng thái.

Thiết kế giao diện xem chi tiết hóa đơn và in hóa đơn bằng CSS Print.

### 7.11. Quản lý thanh toán

Hiển thị:

- Mã giao dịch.
- Mã hóa đơn.
- Khách hàng.
- Số tiền.
- Phương thức thanh toán.
- Thời gian thanh toán.
- Trạng thái.

Phương thức thanh toán gồm tiền mặt và chuyển khoản ngân hàng.

Chỉ mô phỏng thanh toán, không tích hợp cổng thanh toán thật.

### 7.12. Quản lý khuyến mãi

Hiển thị:

- Mã khuyến mãi.
- Tên chương trình.
- Loại giảm giá.
- Giá trị giảm giá.
- Ngày bắt đầu.
- Ngày kết thúc.
- Trạng thái.

Có giao diện tạo, chỉnh sửa và ngừng áp dụng khuyến mãi.

### 7.13. Báo cáo và thống kê

Thiết kế các biểu đồ và bảng thống kê:

- Doanh thu theo ngày, tháng và năm.
- Doanh thu theo từng sân.
- Doanh thu từ dịch vụ.
- Tổng số lượt đặt sân.
- Tỷ lệ sử dụng sân.
- Tỷ lệ hủy đặt sân.
- Khung giờ được đặt nhiều nhất.
- Khách hàng sử dụng dịch vụ nhiều nhất.
- Dịch vụ bán chạy nhất.

Có bộ lọc thời gian và chức năng xuất báo cáo CSV từ dữ liệu mẫu.

### 7.14. Cài đặt hệ thống

Bao gồm:

- Tên cơ sở sân cầu lông.
- Logo.
- Địa chỉ.
- Số điện thoại.
- Email.
- Giờ mở cửa.
- Giờ đóng cửa.
- Chính sách đặt sân.
- Chính sách hủy sân.
- Thông tin thanh toán.

## 8. Xây dựng giao diện nhân viên

Thiết kế giao diện nhân viên đồng nhất với Admin nhưng giới hạn các chức năng.

Bao gồm:

- Dashboard nhân viên.
- Xem lịch đặt sân.
- Tạo đơn đặt sân trực tiếp.
- Xác nhận đặt sân.
- Quản lý thông tin khách hàng.
- Check-in khi khách đến sân.
- Thêm dịch vụ phát sinh.
- Check-out khi khách trả sân.
- Tạo hóa đơn.
- Xác nhận thanh toán.
- Xem và chỉnh sửa thông tin cá nhân.

Không hiển thị các chức năng quản lý nhân viên, cấu hình toàn hệ thống hoặc báo cáo tài chính tổng thể của Admin.

## 9. Xây dựng giao diện khách hàng

Giao diện khách hàng phải có thiết kế khác với giao diện quản trị, mang phong cách website dịch vụ thể thao hiện đại.

### 9.1. Trang chủ

Bao gồm:

- Header.
- Logo.
- Menu điều hướng.
- Banner giới thiệu sân cầu lông.
- Nút đặt sân ngay.
- Danh sách sân nổi bật.
- Bảng giá thuê sân.
- Dịch vụ đi kèm.
- Giới thiệu cơ sở vật chất.
- Hướng dẫn đặt sân.
- Thông tin liên hệ.
- Footer.

### 9.2. Trang danh sách sân

Hiển thị dạng Card:

- Hình ảnh sân.
- Tên sân.
- Loại sân.
- Giá thuê.
- Mô tả ngắn.
- Trạng thái hoạt động.
- Nút xem chi tiết.
- Nút đặt sân.

Có chức năng tìm kiếm và lọc sân.

### 9.3. Trang chi tiết sân

Bao gồm:

- Bộ sưu tập hình ảnh.
- Tên sân.
- Mô tả chi tiết.
- Giá thuê.
- Tiện ích.
- Nội quy sử dụng sân.
- Lịch khung giờ còn trống.
- Nút đặt sân.

### 9.4. Trang đặt sân

Thiết kế quy trình đặt sân theo từng bước:

Bước 1: Chọn sân cầu lông.

Bước 2: Chọn ngày sử dụng.

Bước 3: Chọn khung giờ bắt đầu và kết thúc.

Bước 4: Chọn dịch vụ đi kèm nếu có.

Bước 5: Kiểm tra thông tin đặt sân.

Bước 6: Chọn phương thức thanh toán.

Bước 7: Xác nhận đặt sân.

Hiển thị bảng tạm tính tiền thuê sân, tiền dịch vụ, giảm giá và tổng thanh toán.

Tự động cập nhật tổng tiền bằng JavaScript khi người dùng thay đổi lựa chọn.

### 9.5. Trang xác nhận đặt sân

Hiển thị:

- Thông báo đặt sân thành công.
- Mã đặt sân.
- Thông tin khách hàng.
- Tên sân.
- Ngày sử dụng.
- Khung giờ sử dụng.
- Tổng tiền.
- Phương thức thanh toán.
- Nút xem lịch sử đặt sân.
- Nút quay lại trang chủ.

### 9.6. Trang lịch sử đặt sân

Hiển thị danh sách các đơn đặt sân của khách hàng.

Cho phép xem chi tiết, lọc trạng thái và mô phỏng hủy đặt sân theo điều kiện.

### 9.7. Trang thông tin cá nhân

Bao gồm:

- Ảnh đại diện.
- Họ và tên.
- Email.
- Số điện thoại.
- Cập nhật thông tin cá nhân.
- Đổi mật khẩu.

### 9.8. Trang liên hệ

Bao gồm:

- Địa chỉ sân cầu lông.
- Số điện thoại.
- Email.
- Giờ hoạt động.
- Biểu mẫu liên hệ.
- Khu vực hiển thị bản đồ hoặc hình ảnh minh họa vị trí.

## 10. Xử lý dữ liệu mẫu bằng JavaScript

Do chưa có Backend, hãy sử dụng Mock Data để mô phỏng dữ liệu của hệ thống.

Tạo dữ liệu mẫu có tính liên kết giữa các đối tượng:

- Tài khoản.
- Sân cầu lông.
- Khung giờ.
- Đơn đặt sân.
- Khách hàng.
- Nhân viên.
- Dịch vụ.
- Hóa đơn.
- Thanh toán.
- Khuyến mãi.

Sử dụng LocalStorage để lưu dữ liệu mẫu và duy trì dữ liệu khi tải lại trang.

Các thao tác phải thực sự hoạt động trên dữ liệu mẫu:

- Thêm dữ liệu.
- Chỉnh sửa dữ liệu.
- Xóa dữ liệu.
- Tìm kiếm.
- Lọc dữ liệu.
- Sắp xếp.
- Phân trang.
- Đặt sân.
- Kiểm tra trùng lịch.
- Tính tiền thuê sân.
- Tính tiền dịch vụ.
- Thay đổi trạng thái đặt sân.
- Tạo hóa đơn.
- Mô phỏng thanh toán.
- Cập nhật thống kê.

Dữ liệu phải nhất quán giữa giao diện Admin, Staff và Customer khi sử dụng cùng một trình duyệt và cùng địa chỉ localhost.

Không chỉ thiết kế giao diện tĩnh hoặc tạo các nút không có chức năng.

## 11. Chuẩn bị tích hợp Backend trong tương lai

Tổ chức JavaScript theo hướng tách biệt giao diện, xử lý nghiệp vụ và truy xuất dữ liệu.

Tạo file config.js để lưu các cấu hình chung.

Ví dụ:

```javascript
const CONFIG = {
  USE_MOCK_DATA: true,
  API_BASE_URL: "/badminton-management/backend/api",
  CURRENCY: "VND",
  LOCALE: "vi-VN",
};
```

Tạo file api.js làm lớp xử lý các yêu cầu HTTP bằng Fetch API trong tương lai.

Tạo file mock-service.js để xử lý dữ liệu mẫu trong giai đoạn hiện tại.

Các file JavaScript của từng trang không nên truy cập trực tiếp LocalStorage để thực hiện nghiệp vụ. Thay vào đó, sử dụng các hàm từ lớp xử lý dữ liệu chung.

Khi Backend được xây dựng sau này, tôi muốn có thể chuyển từ Mock Data sang API PHP mà không phải viết lại toàn bộ giao diện.

Backend trong tương lai sẽ được tổ chức theo nguyên tắc mỗi API nằm trong một file PHP riêng biệt, ví dụ:

```text
backend/
├── config/
│   └── database.php
│
└── api/
    ├── register.php
    ├── login.php
    ├── logout.php
    │
    ├── courts/
    │   ├── get_all.php
    │   ├── get_by_id.php
    │   ├── create.php
    │   ├── update.php
    │   └── delete.php
    │
    └── bookings/
        ├── get_all.php
        ├── get_by_id.php
        ├── create.php
        ├── update.php
        └── cancel.php
```

Đây chỉ là cấu trúc tham khảo cho giai đoạn phát triển sau. Không tạo hoặc triển khai các file PHP này trong giai đoạn hiện tại.

## 12. Các thành phần giao diện dùng chung

Xây dựng các thành phần có thể tái sử dụng:

- Button.
- Input.
- Select.
- Checkbox.
- Radio Button.
- Modal.
- Confirm Dialog.
- Toast Notification.
- Badge trạng thái.
- Data Table.
- Pagination.
- Search Box.
- Filter.
- Breadcrumb.
- Dropdown Menu.
- Loading Spinner.
- Empty State.
- Error State.
- Statistics Card.
- Sidebar.
- Header.
- Footer.

Đảm bảo thiết kế đồng nhất trên tất cả các trang.

## 13. Yêu cầu chất lượng mã nguồn

- Code rõ ràng, dễ đọc và dễ bảo trì.
- Đặt tên file, biến và hàm có ý nghĩa.
- Tách riêng HTML, CSS và JavaScript.
- Hạn chế viết CSS và JavaScript trực tiếp trong HTML.
- Không dồn toàn bộ JavaScript vào một file lớn.
- Không lặp lại mã nguồn không cần thiết.
- Chú thích những đoạn code xử lý nghiệp vụ quan trọng.
- Sử dụng HTML Semantic.
- Kiểm tra dữ liệu nhập từ biểu mẫu.
- Xử lý các trường hợp không có dữ liệu.
- Không để xảy ra lỗi trong Developer Console.
- Không để đường dẫn hình ảnh hoặc liên kết bị lỗi.
- Không sử dụng thông tin cá nhân thật trong dữ liệu mẫu.
- Không sử dụng mật khẩu thật.
- Phân quyền bằng JavaScript chỉ phục vụ mô phỏng giao diện, không được xem là cơ chế bảo mật thực tế.

## 14. Tài khoản đăng nhập thử nghiệm

Tạo sẵn 3 tài khoản mẫu để kiểm tra giao diện.

**Admin**

- Email: admin@example.com
- Mật khẩu: Admin123

**Staff**

- Email: staff@example.com
- Mật khẩu: Staff123

**Customer**

- Email: customer@example.com
- Mật khẩu: Customer123

Sau khi đăng nhập thành công bằng dữ liệu mẫu, tự động chuyển hướng đến trang tương ứng với vai trò.

Đây chỉ là tài khoản thử nghiệm Frontend, không phải hệ thống xác thực thực tế.

## 15. Yêu cầu thực hiện

Hãy trực tiếp kiểm tra thư mục làm việc hiện tại và thực hiện lần lượt:

1. Kiểm tra cấu trúc dự án hiện có.
2. Tạo các thư mục và file Frontend cần thiết.
3. Xây dựng hệ thống CSS dùng chung.
4. Xây dựng layout và các thành phần giao diện.
5. Xây dựng các trang đăng nhập và đăng ký.
6. Hoàn thiện giao diện Admin.
7. Hoàn thiện giao diện Staff.
8. Hoàn thiện giao diện Customer.
9. Xây dựng Mock Data và xử lý JavaScript.
10. Kiểm tra liên kết điều hướng giữa các trang.
11. Kiểm tra các chức năng tương tác.
12. Kiểm tra Responsive Design.
13. Sửa các lỗi phát hiện được.
14. Viết file README.md hướng dẫn sử dụng.

Không chỉ cung cấp đoạn code mẫu hoặc giải thích lý thuyết. Hãy trực tiếp tạo và chỉnh sửa các file trong thư mục dự án.

Không tự ý xóa hoặc ghi đè các file có sẵn không liên quan đến dự án.

Nếu môi trường không hỗ trợ kiểm thử trình duyệt, hãy ghi rõ những chức năng chưa được kiểm thử.

## 16. Kết quả mong muốn

Sau khi hoàn thành, tôi muốn nhận được một website Frontend hoàn chỉnh có thể chạy trực tiếp trên XAMPP.

Đường dẫn chạy dự kiến:

```text
http://localhost:9000/badminton-management/
```

Nếu sử dụng tên thư mục dự án khác, hãy điều chỉnh đường dẫn tương ứng.

File README.md cần trình bày:

- Giới thiệu dự án.
- Công nghệ sử dụng.
- Cấu trúc thư mục.
- Hướng dẫn chạy trên XAMPP.
- Danh sách tài khoản mẫu.
- Danh sách chức năng đã hoàn thành.
- Các chức năng đang sử dụng Mock Data.
- Cách khôi phục dữ liệu mẫu.
- Hướng dẫn tích hợp Backend PHP trong tương lai.
- Các giới hạn và chức năng chưa được kiểm thử.

Lưu ý quan trọng cuối cùng: Giai đoạn này CHỈ XÂY DỰNG FRONTEND bằng HTML, CSS và JavaScript thuần. KHÔNG CODE BACKEND PHP, KHÔNG TẠO DATABASE MYSQL và KHÔNG TRIỂN KHAI API THẬT.

Hãy bắt đầu thực hiện dự án ngay trong thư mục làm việc hiện tại.
