# Kết quả kiểm tra Frontend

Ngày kiểm tra: **01/12/2026** (Asia/Saigon).

## Kết quả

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
