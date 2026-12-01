# Đăng ký tài khoản — hướng dẫn và kết quả kiểm thử

Đã triển khai trực tiếp trong `C:\xampp\htdocs\badminton-management` ngày 01/12/2026. Đã đọc toàn bộ `AGENTS.md` và `REGISTER_TASK.md`; yêu cầu hiện tại triển khai backend đăng ký được áp dụng thay cho hướng dẫn chỉ frontend của giai đoạn trước.

## Chạy website

1. Mở thư mục dự án bằng Visual Studio Code.
2. Bật Apache cổng **9000** và MySQL cổng **3307** trong XAMPP.
3. Mở [trang đăng ký](http://localhost:9000/badminton-management/register.html).
4. Nhập thông tin, xác nhận mật khẩu, chọn đồng ý điều khoản và bấm **Tạo tài khoản**.

Nếu tab còn dùng mã cũ từ bộ nhớ đệm, tải lại bằng Ctrl+F5 hoặc mở [đường dẫn có phiên bản](http://localhost:9000/badminton-management/register.html?v=register-backend-20261201).

Không cần cài dependency, npm, framework hoặc chạy Node.js. Dùng lại file PDO `backend/config/database.php` và bảng `badminton_management.users` đã có; không tạo hoặc thay đổi cấu trúc MySQL.

## File đã tạo mới

| File | Chức năng |
| --- | --- |
| `backend/api/register.php` | Toàn bộ nghiệp vụ đăng ký: POST JSON, xác thực kiểu và giá trị, kiểm tra trùng bằng PDO Prepared Statements, băm mật khẩu, INSERT và xử lý UNIQUE khi đăng ký đồng thời. |
| `postman/register.postman_collection.json` | Collection Postman gồm 15 request và các kiểm tra response tự động. |
| `postman/REGISTER_TESTS.md` | Hướng dẫn chạy, Postman, SQL đối chiếu, kết quả thực tế và giới hạn. |

## File đã chỉnh sửa

| File | Thay đổi |
| --- | --- |
| `frontend/assets/js/auth.js` | Dùng lại giao diện/form hiện tại; ánh xạ đủ sáu trường; kiểm tra dữ liệu; lấy boolean từ checkbox.checked; khóa nút khi gửi; hiển thị phản hồi bằng textContent; reset sau thành công, giữ dữ liệu khi lỗi; giữ ẩn/hiện mật khẩu; bỏ tự đăng nhập. |
| `frontend/assets/js/api.js` | Riêng đăng ký luôn gọi API PHP cùng origin, kể cả khi USE_MOCK_DATA=true; xử lý HTTP, JSON, lỗi mạng và timeout. Các chức năng khác giữ cơ chế mock. |
| `frontend/assets/js/mock-service.js` | Loại bỏ nhánh đăng ký giả và việc ghi mật khẩu đăng ký vào LocalStorage. |
| `register.html` | Thêm phiên bản vào đường dẫn module để tải mã đăng ký mới. |
| `README.md` | Cập nhật hướng dẫn PHP/MySQL cho đăng ký, phân biệt phần đăng ký thật và các chức năng mẫu. |

Giữ nguyên CSS, màu sắc, font, bố cục, hình ảnh và file kết nối PDO có sẵn. `AGENTS.md`, `REGISTER_TASK.md` và các tài liệu liên quan đã được cập nhật theo cấu trúc backend; các luồng nghiệp vụ khác giữ nguyên.

## API

**POST** `http://localhost:9000/badminton-management/backend/api/register.php`

Header: `Content-Type: application/json`

Body → raw → JSON:

```json
{
  "full_name": "Nguyễn Văn Kiểm Thử",
  "phone": "0901234567",
  "email": "register-demo@example.test",
  "password": "Test123456",
  "confirm_password": "Test123456",
  "terms_accepted": true
}
```

Thay email và số điện thoại nếu đã tồn tại. `phone` phải là chuỗi; `terms_accepted` phải là boolean `true`, không chấp nhận `1`, `"true"` hoặc `"on"`.

Thành công trả HTTP **201**:

```json
{
  "success": true,
  "message": "Đăng ký tài khoản thành công!"
}
```

Dữ liệu sai trả **400**; trùng email/điện thoại trả **409**; phương thức khác POST trả **405**, kèm `Allow: POST`; lỗi hệ thống trả **500**. Mọi phản hồi là JSON tiếng Việt, không chứa mật khẩu, hash, câu SQL hoặc thông tin kết nối.

Họ tên được trim và giới hạn 100 ký tự Unicode; email được trim, kiểm tra FILTER_VALIDATE_EMAIL và giới hạn 255 ký tự. Điện thoại có 10 chữ số, bắt đầu bằng 0. Mật khẩu tối thiểu 8 ký tự và giữ nguyên khoảng trắng. PHP hiện dùng bcrypt qua PASSWORD_DEFAULT, vì vậy từ chối mật khẩu chứa NUL hoặc dài hơn 72 byte UTF-8 để tránh cắt mật khẩu âm thầm. Xác nhận mật khẩu chỉ dùng kiểm tra, không lưu.

Client không được quyết định `role`, `status`, `id`, `created_at`, `updated_at`; API chỉ INSERT năm trường được phép và dùng mặc định của MySQL.

## Kiểm thử bằng Postman

1. Chọn **Import** → chọn `postman/register.postman_collection.json`.
2. Biến collection `base_url` đã đặt là `http://localhost:9000/badminton-management`.
3. Chạy cả collection bằng **Run collection**, đúng thứ tự 01 → 15, một vòng.
4. Request đầu tự tạo email/điện thoại thử mới. Request 04 và 06 dùng lại dữ liệu đó để kiểm tra trùng.
5. Request 12 gửi `role=admin`, `status=blocked`, `id=999999`; phản hồi vẫn là 201, nhưng dữ liệu lưu phải là `customer`, `active`, ID tự tăng. Đối chiếu email trong biến collection `other_email` bằng SQL bên dưới.

Mỗi lần chạy toàn bộ collection sẽ tạo **hai tài khoản thử mới**; collection không xóa dữ liệu. Collection đã được kiểm tra cấu trúc JSON và cú pháp script; chưa chạy bằng ứng dụng Postman. Kiểm thử HTTP thực tế được thực hiện trực tiếp trên Apache bằng công cụ kiểm thử riêng.

| Trường hợp yêu cầu | Kết quả mong đợi | Kết quả thực tế |
| --- | --- | --- |
| Đăng ký hợp lệ | 201 | Đạt qua HTTP và giao diện |
| Bỏ trống họ tên | 400 | Đạt |
| Email sai định dạng | 400 | Đạt |
| Email đã tồn tại | 409 | Đạt, đúng thông báo; gồm khác chữ hoa/thường |
| Điện thoại không hợp lệ | 400 | Đạt |
| Điện thoại đã tồn tại | 409 | Đạt, đúng thông báo |
| Mật khẩu dưới 8 ký tự | 400 | Đạt, gồm ký tự tiếng Việt |
| Xác nhận không khớp | 400 | Đạt |
| Chưa đồng ý điều khoản | 400 | Đạt, gồm sai kiểu boolean |
| GET | 405 | Đạt, có Allow: POST |
| JSON không hợp lệ | 400 | Đạt, gồm null/array/scalar/UTF-8 lỗi |
| Lỗi kết nối database | 500 | Đạt trong bản sao API/cấu hình biệt lập; không dừng MySQL thật |
| Gửi kèm role admin | Không được cấp quyền admin | Đạt, kiểm chứng trực tiếp role=customer |

Để kiểm thử lỗi kết nối từ Postman, chỉ dùng một bản sao thử nghiệm với cấu hình kết nối không khả dụng và gửi body hợp lệ. Không cần sửa cấu hình dự án hiện tại hay ngắt MySQL đang sử dụng. File kết nối có sẵn trả thông báo an toàn `Kết nối cơ sở dữ liệu thất bại`; các lỗi xử lý khác trả `Đã xảy ra lỗi hệ thống. Vui lòng thử lại sau.`

## Đối chiếu trong phpMyAdmin

Chọn database `badminton_management`, mở tab **SQL** và chạy:

```sql
SELECT
    id,
    full_name,
    phone,
    email,
    role,
    terms_accepted,
    status,
    created_at,
    updated_at
FROM users
ORDER BY id DESC;
```

Tài khoản mới phải có `role=customer`, `status=active`, `terms_accepted=1`, ID tự tăng và thời gian do MySQL tạo. Có thể kiểm tra riêng cột `password` trong phpMyAdmin để xác nhận không lưu mật khẩu gốc; PHP hiện lưu chuỗi bcrypt bắt đầu bằng `$2y$`. Không đưa hash vào response API.

## Kết quả kiểm thử triển khai đăng ký trước khi điều chỉnh cấu trúc

- **82/82 trường hợp HTTP đạt**, tương ứng 103 request qua Apache/MySQL. Ba nhóm cạnh tranh đồng thời, mỗi nhóm tám request trùng email, điện thoại hoặc cả hai, đều nhận đúng **1 × 201 và 7 × 409**.
- **10/10 nhóm kiểm tra JavaScript đạt**: gọi đúng API, bỏ qua mock khi đăng ký, lỗi mạng, timeout, JSON lỗi, dữ liệu sai, khóa nút/chống submit lặp, phục hồi khi lỗi, reset khi thành công và không tự gọi đăng nhập. Những lỗi mạng/timeout được kiểm tra bằng giả lập phản hồi trong kiểm thử mã JavaScript, không phải bằng cách ngắt mạng thật.
- **2/2 tình huống lỗi hệ thống đạt** trong bản sao biệt lập: kết nối DB không khả dụng và exception nội bộ; đều trả trạng thái 500, không lộ nội dung lỗi riêng tư. Mã endpoint được sao chép nguyên bản; chỉ cấu hình trong bản sao được thay thế.
- **Trình duyệt thực tế:** đăng ký thành công trên 127.0.0.1, kiểm tra lỗi họ tên trống/điều khoản, ẩn/hiện mật khẩu, nút đang gửi, reset form/checkbox sau thành công và không chuyển sang trạng thái đăng nhập. Kiểm tra email trùng trên cả 127.0.0.1 và localhost: dữ liệu còn nguyên, nút được bật lại, thông báo đúng. Không quan sát thấy lỗi console trong các lần kiểm tra này.
- PHP lint và JavaScript syntax check đều đạt; Git diff không có lỗi khoảng trắng. Không có thay đổi CSS.
- Đối chiếu **17/17 bản ghi thử**: tên tiếng Việt/điện thoại được lưu đúng; password_verify xác nhận hash khớp mật khẩu, kể cả khoảng trắng; role/status/điều khoản và thời gian hợp lệ. Đã so sánh SHOW CREATE TABLE trước/sau, cấu trúc không đổi, ngoại trừ bộ đếm AUTO_INCREMENT tăng do đăng ký.

Ban đầu bảng users có 0 dòng. Có 17 tài khoản thử được tạo trong quá trình kiểm thử và giữ lại, dùng email bắt đầu bằng `register-test-` hoặc `register-browser-`, đuôi `@example.test`. Không xóa bất kỳ dữ liệu nào. Lần đối chiếu đầu phát hiện biến mật khẩu trùng tên với biến trong file cấu hình; đã đổi tên biến của API, hiệu chỉnh đúng tám bản ghi thử đầu tiên và kiểm chứng lại đủ 17 bản ghi. Tài khoản tạo qua trình duyệt có ID 59, email `register-browser-20261201-1358@example.test`. ID có thể không liên tục vì các INSERT cạnh tranh gặp UNIQUE.

## Vấn đề môi trường và giới hạn

Trong một lần kiểm thử, MySQL đã ngắt kết nối; nhật ký InnoDB có lỗi đọc dữ liệu. Sau khi dịch vụ hoạt động trở lại, đã chạy lại kiểm thử HTTP và đối chiếu đầy đủ các bản ghi thành công. Không sửa cấu hình XAMPP hoặc các file dữ liệu hệ thống; nguyên nhân ngắt kết nối chưa được xác định. Nếu lỗi lặp lại, cần kiểm tra dịch vụ MySQL riêng.

Báo cáo triển khai đăng ký trước đây đã được bổ sung bằng nhiệm vụ đăng nhập: tài khoản MySQL mới hiện có thể đăng nhập qua backend/api/login.php và dùng PHP Session. Đăng ký vẫn không tự đăng nhập và không lưu mật khẩu vào LocalStorage/SessionStorage. Đăng xuất/khôi phục/đổi mật khẩu và backend nghiệp vụ khác chưa được triển khai; xem LOGIN_TESTS.md. Chưa kiểm tra trên mọi trình duyệt hoặc thiết bị.

## Điều chỉnh cấu trúc backend

API đăng ký nằm duy nhất tại `backend/api/register.php` và nạp `../config/database.php`. Mọi API PHP phải đặt trong `backend/api/`; mọi cấu hình backend nằm trong `backend/config/`; không tạo API trùng lặp hoặc thư mục API ở gốc. Nghiệp vụ đăng ký giữ nguyên. Kết quả kiểm thử sau di chuyển được bổ sung bên dưới và trong `../VERIFICATION.md`.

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
