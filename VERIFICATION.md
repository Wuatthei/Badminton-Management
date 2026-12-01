# Kết quả kiểm tra Frontend và API đăng ký

Ngày kiểm tra: **01/12/2026** (Asia/Saigon).

## Kết quả giai đoạn frontend ban đầu

Các kiểm tra dưới đây ghi lại giai đoạn frontend trước khi kết nối đăng ký với PHP/MySQL. Kết quả kiểm thử đăng ký hiện tại được bổ sung ở cuối tài liệu.

- **35 trang HTML** đã được mở qua Apache `http://localhost:9000/badminton-management/`: 4 trang chung, 14 Admin, 8 Staff, 9 Customer.
- **72 tài nguyên HTML/CSS/JavaScript/SVG** trả HTTP 200 và nội dung phục vụ khớp file trên đĩa. Đường dẫn tài nguyên HTML, các module import và cú pháp của 17 file JavaScript hợp lệ.
- **56 kiểm tra nghiệp vụ độc lập** đạt. Bộ kiểm tra chạy bằng dữ liệu trong bộ nhớ, không thay đổi dữ liệu trình duyệt.
- Kiểm tra các trang quản lý/khách hàng ở cỡ desktop và 390 px; kiểm tra thêm các trang Admin ở 768 px và 1024 px. Kiểm tra các trang đại diện ở 320 px. Bản cuối được mở lại trong tab sạch ở 1280 px, không có lỗi hoặc cảnh báo console.
- Các bảng lớn và Timeline cuộn trong vùng riêng. Sau sửa, Dashboard không làm tràn chiều ngang tại 320/768 px; số tiền báo cáo hiển thị đủ tại 320 px.
- Không tạo PHP, SQL hoặc cơ sở dữ liệu. Các thư mục `database`, `postman`, `.gitignore` và file yêu cầu `AGENTS.md` được giữ nguyên.

## Các thao tác đã thử trong trình duyệt

1. Đăng nhập từng vai trò, điều hướng toàn bộ trang, guard chuyển Staff về khu vực Staff khi truy cập trang Admin.
2. Thêm sân, tìm kiếm, phân trang, tải lại để xác nhận dữ liệu còn lưu; lọc sân cao cấp.
3. Timeline 17 cột giờ từ 06:00 đến 23:00, chuyển ngày, chọn ô trống để mở biểu mẫu. Đặt sân mới và kiểm tra cảnh báo trùng lịch.
4. Thanh toán hóa đơn mô phỏng, ghi nhận thành công, hóa đơn biến mất khỏi bộ lọc chưa thanh toán.
5. Nhân viên nhận sân, thêm 2 nước suối, trả sân; kiểm tra hóa đơn tự tạo gồm tiền sân 240.000 ₫ và dịch vụ 20.000 ₫, tổng 260.000 ₫.
6. Khách hàng thực hiện đủ 7 bước. Kiểm tra lịch bị chiếm; đổi giờ 20:00–21:00, chọn 2 nước suối và CHAO10: tiền sân 120.000 ₫, dịch vụ 20.000 ₫, giảm 12.000 ₫, tổng 128.000 ₫. Đơn chờ xác nhận vẫn tồn tại sau tải lại.
7. Hủy đơn khách hàng đủ điều kiện; kiểm tra Admin thấy đúng mã đơn, giá tiền và trạng thái đã hủy.
8. Đăng ký: báo lỗi khi mật khẩu xác nhận khác nhau, tạo tài khoản mẫu thành công khi hợp lệ. Quên mật khẩu hiển thị thông báo mô phỏng.
9. Gửi biểu mẫu liên hệ mô phỏng; lưu cài đặt cơ sở.
10. Tải ảnh PNG mẫu lên hồ sơ, lưu và tải lại; kiểm tra ảnh data URL tải thành công.
11. Xuất báo cáo CSV UTF-8 thành công qua trình duyệt.
12. Mở/đóng menu di động; kiểm tra định dạng ngày dd/MM/yyyy, hình ảnh không lỗi tại các trang kiểm tra.
13. Khôi phục dữ liệu mẫu sau kiểm thử: 8 sân, 12 khách hàng và 12 lượt đặt hôm nay. Tài khoản, ảnh và giao dịch phát sinh do kiểm thử đã được loại khỏi bộ dữ liệu phục vụ trải nghiệm.

## Lỗi đã sửa qua kiểm tra

- Selector không hợp lệ tại biểu mẫu thanh toán; đã thay bằng selector CSS chuẩn và thử lại thanh toán thành công.
- Phạm vi bắt nút phân trang có thể bắt cả `body[data-page]`; đã giới hạn trong vùng phân trang.
- Bảng Dashboard ép rộng cột ở tablet; đã sửa kích thước tối thiểu của phần tử grid và giữ cuộn trong bảng.
- Giá trị tiền dài bị cắt trên màn hình 320 px; đã điều chỉnh cỡ chữ phù hợp.
- Ngày native hiển thị theo locale trình duyệt; đã thêm lớp hiển thị dd/MM/yyyy, giữ bộ chọn ngày native.
- Trạng thái `aria-expanded` của sidebar di động; đã đồng bộ với trạng thái mở/đóng thực tế.
- Tồn kho các đơn mở được tạo sẵn; đã giữ chỗ ngay khi khởi tạo để hoàn tồn chính xác lúc hủy.

## Phạm vi còn cần kiểm tra thực tế

- Chưa kiểm tra trên thiết bị iOS/Android thật, Safari/Firefox hoặc mọi phiên bản trình duyệt.
- Đã xây dựng CSS Print và xem chi tiết hóa đơn; chưa kiểm tra đầu ra máy in vật lý.
- Đã thử tải PNG mẫu; chưa kiểm tra mọi file JPG/WebP, độ phân giải ảnh và tình huống hết dung lượng lưu trữ.
- Không kiểm tra toàn bộ tổ hợp dữ liệu nhập, mọi cấu hình giờ/giá hoặc thao tác đồng thời từ nhiều tab. Mock LocalStorage không thay thế transaction phía server.
- Backend, API PHP, MySQL, email, hoàn tiền, thanh toán và bản đồ thật nằm ngoài giai đoạn này.

## Cấu trúc API đăng ký hiện hành

- File thực thi duy nhất: `backend/api/register.php`.
- Endpoint: `http://localhost:9000/badminton-management/backend/api/register.php`.
- Kết nối dùng chung: `backend/config/database.php`, nạp bằng `require_once __DIR__ . '/../config/database.php';`.
- HTML/JavaScript và Postman sử dụng đường dẫn backend; quy định áp dụng cho các API sau được ghi ở đầu `AGENTS.md`.

## Kiểm thử sau khi chuyển API vào backend/api — 01/12/2026

| Kiểm tra | Kết quả thực tế |
| --- | --- |
| Cấu trúc thư mục | Chỉ có một register.php tại backend/api/register.php; thư mục API ở gốc đã được xóa sau khi trống. |
| Nghiệp vụ đăng ký | So sánh mã PHP trước/sau: chỉ thay dòng require_once; toàn bộ xử lý đăng ký giữ nguyên. |
| Đường dẫn require_once | ../config/database.php trỏ đúng backend/config/database.php. |
| API mới qua Apache | GET trả 405, POST hợp lệ trả 201; không bị 404 hoặc lỗi kết nối database. |
| Dữ liệu không hợp lệ | JSON lỗi, họ tên trống và chưa đồng ý điều khoản đều trả 400. |
| Kiểm tra trùng | Email và điện thoại đã có đều trả 409 với thông báo tương ứng. |
| API kiểm tra kết nối có sẵn | backend/api/test_connection.php vẫn trả HTTP 200, success=true. |
| Endpoint cũ | Trả 404 như mong đợi vì đã bị loại bỏ; không còn bản API thứ hai hoặc đường dẫn gọi cũ. |
| HTML và module JavaScript | Cả ba tài nguyên kiểm tra đều trả HTTP 200 và chứa phiên bản/đường dẫn API mới. |
| Tổng kiểm tra cấu trúc và HTTP | 17/17 kiểm tra đạt, gồm 12 request HTTP thực tế. |
| Kiểm tra JavaScript | 10/10 nhóm kiểm tra đạt; đăng ký gọi đúng backend/api/register.php, giữ xử lý lỗi/reset form/chống submit lặp. |
| Postman | Cả 15 request dùng endpoint mới; 16 script trong collection hợp lệ về cú pháp. Chưa chạy collection bằng ứng dụng Postman. |
| Trình duyệt thực tế | Đăng ký thành công tại localhost; thông báo đúng, form được reset, checkbox bỏ chọn, nút được bật lại; không tự đăng nhập, không có lỗi/cảnh báo console quan sát được. |
| MySQL | 2/2 tài khoản thử được lưu đúng; password_verify khớp mật khẩu có khoảng trắng, role=customer, status=active, terms_accepted=1 và thời gian hợp lệ. |
| Bảo toàn cấu hình và giao diện | SHA-256 của backend/config/database.php và tất cả CSS không đổi. Chỉ cập nhật đường dẫn module/API, không sửa giao diện. |
| Cấu trúc bảng users | SHOW CREATE TABLE trước/sau khớp nhau sau khi bỏ bộ đếm AUTO_INCREMENT. |
| Cú pháp | PHP lint, JavaScript syntax check và git diff --check đạt. |

Đã tạo và giữ lại hai tài khoản thử mới có ID **60**, **61**, email bắt đầu bằng `register-move-` và kết thúc bằng `@example.test`. Số tài khoản trước/sau lần kiểm tra này: **17 → 19**. Không xóa hoặc sửa dữ liệu tài khoản có sẵn. Không thay đổi cấu hình XAMPP, file kết nối PDO hay cấu trúc MySQL.

Trong các kiểm tra sau di chuyển, không quan sát thấy lỗi đường dẫn hoặc kết nối database. Kết quả 82 trường hợp trong báo cáo triển khai ban đầu là lịch sử trước lần di chuyển này; không tính lại chúng là kiểm thử vừa thực hiện.


## Đăng nhập PHP Session — 01/12/2026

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
- Không triển khai đăng xuất, khôi phục hoặc đổi mật khẩu, ghi nhớ dài hạn, đặt sân hay thanh toán backend. Nút đăng xuất cũ không giả lập hủy PHP Session và hiện thông báo chưa triển khai.
- Backend nghiệp vụ và liên kết hồ sơ/dữ liệu đặt sân thật vẫn thuộc nhiệm vụ sau; dữ liệu ngoài đăng ký/đăng nhập còn là mẫu.
- REGISTER_TASK.md thiếu ở gốc lúc bắt đầu; không tự tạo lại. Không sửa LOGIN_TASK.md.
- Không còn lỗi đăng nhập quan sát được trong các kiểm thử đã thực hiện; chưa kiểm tra mọi trình duyệt/thiết bị hoặc HTTPS Apache thực tế.


## Đăng xuất PHP Session — 01/12/2026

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
