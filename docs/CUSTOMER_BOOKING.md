# Đặt sân trực tuyến dành cho Customer

Mở [trang đặt sân trên XAMPP](http://localhost:9000/badminton-management/frontend/customer/booking.html) sau khi đăng nhập theo cơ chế sẵn có của dự án. Khởi động Apache cổng 9000 và MySQL/MariaDB cổng 3307 nếu các dịch vụ đang dừng.

Schema `badminton_management` dùng kết nối PDO hiện có ở `backend/config/database.php`. Các tệp `backend/booking-db/schema.sql` và `catalog.sql` bổ sung bảng InnoDB và danh mục khởi tạo khi thiếu. Trên môi trường này, cả hai đã được áp dụng. Khi cài mới, chạy hai tệp theo thứ tự trên trong đúng schema. Đơn và số lượng đặt thật lấy từ MySQL.

## Bảng dữ liệu

- `booking_courts`, `booking_rates`, `booking_settings` lưu sân, giá theo giờ và cấu hình.
- `booking_services` lưu sản phẩm tiêu hao và sức chứa dụng cụ thuê. Hàng tiêu hao trừ tồn khi tạo đơn. Dụng cụ thuê giữ theo mức sử dụng cao nhất trong từng giờ giao nhau giữa các lượt đặt trên mọi sân.
- `booking_promotions` lưu giới hạn và số lượt dùng. Báo giá chỉ đọc dữ liệu.
- `bookings` lưu đơn với khóa duy nhất `(user_id, request_token)`, hash nội dung, index lịch theo sân và ngày. `booking_items` lưu dịch vụ, số lượng và đơn giá tại thời điểm đặt.

Mọi luồng ghi vào bảng `bookings` cần lấy khóa dòng sân trước, rồi dùng locking read để kiểm tra giao nhau. API hiện có một đường ghi. Trong cùng giao dịch, API khóa dịch vụ theo thứ tự mã, khóa mã khuyến mãi, kiểm tra báo giá và ghi toàn bộ dữ liệu. Deadlock và lock timeout được thử lại tối đa ba lần. Đơn chờ xác nhận, đã xác nhận, đang dùng và hoàn thành đều giữ giờ. Đơn hủy giải phóng giờ.

## API

Các endpoint nhận POST JSON dưới `backend/api/customer-booking/`.

- `catalog.php` đọc cấu hình và danh mục.
- `availability.php` đọc lịch trống theo sân và ngày. Truyền thêm giờ bắt đầu và kết thúc để xem số lượng dịch vụ khả dụng trong khoảng đó.
- `quote.php` kiểm tra giờ, giá, dịch vụ và khuyến mãi, trả về chữ ký báo giá.
- `create.php` tạo đơn trong giao dịch. Xung đột giờ trả HTTP 409 `BOOKING_CONFLICT`. Cùng token và nội dung trả cùng đơn. Cùng token với nội dung khác trả HTTP 409 `REQUEST_TOKEN_REUSED`.
- `confirmation.php` chỉ đọc đơn của tài khoản khách hàng đã tạo. Tải lại trang xác nhận không gọi API tạo đơn.

API tạo đơn, xác nhận và thanh toán dùng phiên PHP của `backend/api/login.php`. Backend lấy ID, vai trò và trạng thái khách hàng từ `users`. `bookings.user_id` của đơn mới được lưu dưới dạng `user:<id>`, giúp cùng một tài khoản xem lại sau khi đăng nhập trên trình duyệt khác. Đơn cũ dùng mã phiên ngẫu nhiên vẫn được lưu trong MySQL, nhưng không tự gán cho tài khoản dựa trên số điện thoại hoặc cookie cũ. Sau khi đối chiếu đúng chủ đơn, dữ liệu cũ cần được liên kết riêng nếu muốn mở lại xác nhận.

## Kiểm thử

Nhập Collection và Environment trong `postman/`, giữ Cookie Jar và dùng địa chỉ QA nếu chạy các request ghi. Chọn ngày trong tương lai. Chạy lần lượt từ Đăng nhập Customer đến Xác nhận. Để thử một đơn mới, chọn khung giờ trống rồi xóa biến `requestToken` cũ. Các ca song song và rollback cần chạy với schema QA cô lập.

Đã kiểm tra API và dữ liệu MySQL qua HTTP, gồm các khoảng trùng toàn phần, nằm bên trong, bao phủ, giao một phần, liền kề, khác sân/ngày, trạng thái đã hủy và các trạng thái còn giữ giờ. Cùng token gửi đồng thời trả cùng ID, còn hai hoặc ba Customer cạnh tranh giờ thì chỉ một request tạo đơn. Các ca tranh món tiêu hao cuối, dụng cụ thuê trùng giờ và lượt khuyến mãi cuối chỉ có một lượt thành công. Lỗi được mô phỏng sau khi đã chèn đơn và cập nhật tồn/lượt dùng. Rollback trả cả ba về trạng thái trước đó.

Chrome headless đi hết bảy bước, kiểm tra chuyển về bước giờ khi có xung đột muộn, bấm hai lần và tải lại trang xác nhận. Bước chọn giờ được kiểm tra ở 390, 768 và 1200 px. Collection được kiểm tra cấu trúc JSON và đường dẫn API. Chưa chạy Postman Runner trong ứng dụng Postman.


## VietQR và thời hạn giữ sân

Migration `backend/migrations/001_transfer_hold.sql` bổ sung `booking_settings.bank_hold_minutes` (mặc định 15), `bookings.payment_expires_at` và `bookings.expired_at`, mở rộng `payment_status` và thêm index cho tra cứu đơn đến hạn. Cột `payment_reported_at` hiện có được dùng lại. Đơn chuyển khoản có số tiền dương được tạo sau migration hết hạn sau tối đa 15 phút, hoặc tại giờ bắt đầu chơi nếu đến sớm hơn. Đơn cũ và đơn tiền mặt giữ nguyên thời hạn trước đó. Những đơn cũ đã báo chuyển khoản được hiển thị là đang xác minh.

Backend xử lý đơn đến hạn khi có yêu cầu xem lịch, báo giá, đặt sân hoặc xem trạng thái thanh toán. Giao dịch khóa sân rồi kiểm tra lại đơn. Nếu đủ điều kiện hết hạn, đơn chuyển sang `expired` về thanh toán và `cancelled` về đặt sân. Hệ thống giữ lại bản ghi, hoàn hàng tiêu hao và lượt khuyến mãi, và giải phóng dụng cụ thuê tính theo lịch. Đơn đã trả tiền hoặc đã báo chuyển khoản đúng hạn được bảo vệ. Đơn đang xác minh tiếp tục giữ đúng khung giờ đặt đến khi kết thúc; thông báo đến sau hạn được lưu để đối soát và không khôi phục đơn. Chưa có tác vụ chạy nền, webhook ngân hàng hoặc giao diện xử lý đối soát, nên trạng thái xác minh cần một quy trình xử lý riêng để kết thúc.

API POST JSON dưới `backend/api/payments/`: `status.php` trả trạng thái và giờ máy chủ, `generate-qr.php` trả URL VietQR theo đơn, `download-qr.php` tải ảnh đính kèm và `report-transfer.php` ghi nhận khách báo đã chuyển khoản. Các endpoint kiểm tra phiên đăng nhập PHP và quyền sở hữu. Frontend kiểm tra trạng thái mỗi 5 giây khi modal đang mở, dừng khi đóng hoặc khi đã trả tiền/hết hạn. Tải lại QR đọc dữ liệu của đơn cũ và dùng thời hạn cũ. 

Nhóm **VietQR (đơn chuyển khoản)** trong Postman dùng mã đơn và cookie từ lượt đặt thử. Kiểm thử HTTP và Chrome chạy với schema tạm đã được dọn sau kiểm thử. Không chuyển tiền thật.
