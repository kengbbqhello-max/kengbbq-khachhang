# Lịch sử phiên bản QL Khách Hàng

| Phiên bản | Ngày | Nội dung |
| --- | --- | --- |
| v1 | 2026-12-10 | Trang mới: đăng nhập riêng (tài khoản tạo ở KẺNG BBQ TỔNG: quản lý chuỗi, quản lý chi nhánh, NV CSKH). Tổng quan, Booking (nhập tay), Feedback khách (từ nhân viên + khảo sát Google Sheet realtime 30 giây), Thống kê khách (đọc từ QL Nhân Sự). 5/5 test. Chỉ chạy demo, chưa đưa lên web thật. |

- 2026-12-12: thêm vai trò **Lead**; NV CSKH và Lead chỉ vào Booking (xem, thêm, đổi trạng thái) và Feedback khách (xem); Tổng quan, Thống kê, Cài đặt bị chặn ở máy chủ. Hub: thêm lựa chọn Lead khi tạo tài khoản.

Thay đổi đi kèm ở trang khác (không làm đổi dữ liệu của chúng):
- KẺNG BBQ TỔNG v3: tab QL Khách Hàng ở "Tài khoản quản lý" (có chọn vai trò), chi nhánh mới/sửa được gửi sang cả QL Nhân Sự và QL Khách Hàng. Bản sao trước: keng-tong-v2-backup.
- QL Nhân Sự (keng-nv): thêm cổng đọc `GET /internal/khach` (chỉ đọc, có khóa). Không đổi giao diện hay dữ liệu, vẫn v6. Bản sao trước: keng-nv-v6-backup.
| v2 | 2026-12-10 | Thêm cổng đọc `GET /internal/summary` (chỉ đọc, có khóa SYNC_SECRET) cho Dashboard Tổng: booking, doanh thu, lượt khách, tỉ lệ không đến, điểm hài lòng, phản hồi Chê. Không đổi giao diện hay dữ liệu. Bản sao trước: keng-kh-v1b-backup. |

- 2026-12-12 (đã code, CHỜ DUYỆT demo, chưa deploy): Thống kê khách nhập và lưu tại QL Khách Hàng (Quản lý, Lead; nhập Excel chỉ Quản lý), bỏ khỏi QL Nhân Sự; cổng /internal/bookings cho web nhân viên. Khi deploy: port src/cloud, tạo bảng và chép số liệu từ nv_cust_stats.
