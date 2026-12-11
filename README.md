# QL Khách Hàng v1 (Kẻng BBQ)

Web admin phụ của chuỗi, mở từ **KẺNG BBQ TỔNG**. Có đăng nhập riêng, phiên bản riêng, cập nhật độc lập với Kho Tổng và QL Nhân Sự.

| | Cổng demo | Cổng thật |
| --- | --- | --- |
| QL Khách Hàng | 3401 | 3411 |

```
npm run demo     # dữ liệu mẫu trong bộ nhớ; tài khoản: admin, ql1, ql2, cskh · mật khẩu demo1234
npm start        # dữ liệu thật ở data/khachhang.db
npm test
```

Cần chạy cùng lúc QL Nhân Sự (`keng-nv`) để có Thống kê khách và Feedback nhân viên. Biến môi trường: `SYNC_SECRET` (cùng giá trị với hub và QL Nhân Sự), `NV_URL` (mặc định http://localhost:3201 khi demo, 3211 khi chạy thật), `KH_SHEET_ID` (mặc định là Google Sheet khảo sát khách).

## Ai thấy gì
- **Quản lý chuỗi** (tài khoản không gắn chi nhánh): chọn "Cả chuỗi" hoặc từng chi nhánh, nhập booking cho bất kỳ chi nhánh, có trang Cài đặt.
- **Quản lý chi nhánh**: chỉ thấy và thêm booking của chi nhánh mình.
- **NV CSKH và Lead**: chỉ thấy menu Booking (xem, thêm, đổi trạng thái; không sửa, không xóa) và Feedback khách (xem cả tab nhân viên lẫn khảo sát). Tổng quan, Thống kê, Cài đặt bị chặn ở máy chủ (403). Gắn một chi nhánh hoặc cả chuỗi như quản lý.
- Tài khoản tạo ở KẺNG BBQ TỔNG, mục "Tài khoản quản lý", tab QL Khách Hàng; chọn chi nhánh và vai trò.

## Dữ liệu
- **Booking**: bảng `bookings` của riêng trang này (tên, SĐT, ngày giờ, số khách, ghi chú; Mới → Đã xác nhận → Đã đến / Không đến / Đã hủy).
- **Feedback nhân viên + Thống kê khách**: đọc từ QL Nhân Sự qua `GET /internal/khach` (chỉ đọc, khóa SYNC_SECRET).
- **Khảo sát khách**: đọc Google Sheet bằng đường xuất CSV (sheet phải để "Bất kỳ ai có đường liên kết đều xem được"), làm mới mỗi 30 giây; trình duyệt cũng tự làm mới mỗi 30 giây. Cột theo thứ tự form: 5 đến 16 là 12 tiêu chí, 17 hài lòng tổng thể, 18 quay lại, 19 giới thiệu, 20 góp ý. Đổi thứ tự cột trong form thì phải sửa `CRITERIA`/`surveyRows` ở `server.js`.
- Chi nhánh trong sheet nối với chi nhánh hệ thống bằng tên (bỏ chữ Kẻng/BBQ) hoặc chọn tay ở Cài đặt.

## Trang
Tổng quan (booking hôm nay/mai/7 ngày tới, doanh thu, khách, khảo sát, feedback, so sánh chi nhánh, lời chê chưa xử lý, phiếu điểm thấp, góp ý mới) · Booking · Feedback khách (tab Từ nhân viên, tab Khảo sát Google Sheet) · Thống kê khách · Cài đặt.
