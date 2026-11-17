# Đồng bộ giao diện Administration

Phạm vi: Bản vẽ, Bộ phận, Người dùng, Cảnh báo, Settings, Cấu hình nâng cao và Mẫu email.

- Dùng cùng heading và style với Infrastructure: nền/viền theo theme, bố cục gọn,
  toolbar rõ ràng, bảng có row key ổn định, phân trang, chọn cột và nút làm mới.
- Tìm nhanh bản ghi qua API search hiện có, có debounce và hủy request khi thay đổi
  tìm kiếm/chuyển trang; chọn kết quả mở drawer chi tiết.
- Drawer tạo/sửa/xem dùng chung bố cục, footer Lưu/Hủy, loading; sửa lỗi chi tiết
  không hiển thị ở lần mở đầu và giữ đúng cách hiển thị boolean/0/trường lồng nhau.
- Thao tác UI theo role backend hiện có; không thay quyền hay API backend.
- Chỉ đóng xác nhận xóa sau khi API thành công. Settings và Email không có route
  delete nên không hiển thị thao tác đó; bỏ nút tải PDF không có endpoint cho email.
- Toggle bản vẽ/cảnh báo dùng trạng thái có kiểm soát, chỉ đổi sau khi API xác nhận;
  refresh danh sách đúng trang. Upload ảnh chọn cục bộ, không tự POST khi vừa chọn tệp.
- Settings dùng tab ngang và form dọc; Hủy hoàn tác về dữ liệu đã tải; bố cục email
  notification co giãn trên màn hình nhỏ. Cấu hình nâng cao lấy loại trường từ Form
  để mở đúng editor ngay khi sửa bản ghi.
- Email dùng chung CRUD workspace, editor không mutate record Redux, biến mẫu có
  thể copy. Drawer và URL xem chi tiết có preview HTML trong iframe sandbox và tab
  mã nguồn; editor/toolbar hỗ trợ nền sáng/tối.

Không thêm dependency, không đổi schema và không chạy thao tác ghi lên production.
Các hành động tạo/sửa/xóa/đổi mật khẩu chỉ chạy khi người dùng gửi form trên giao diện.

Kiểm tra mới tại `frontend/tests/administration.test.cjs`: phân trang/refresh, permission
matrix, cột hiển thị, đọc chi tiết lần đầu, custom preview và nhãn song ngữ.

```sh
node --test backend/tests/database-module.test.js backend/tests/cron-nvr.test.js backend/tests/infra-detail.test.js server-agent/tests/trackingTables.test.js frontend/tests/database-excel.test.cjs frontend/tests/infra-detail.test.cjs frontend/tests/administration.test.cjs
```

Kết quả: 50/50 kiểm thử đạt; lint các file giao diện thay đổi không lỗi/cảnh báo. Build
production (`npm run build:prod`) thành công; còn cảnh báo kích thước bundle lớn. Chưa xác nhận trực quan bằng browser hoặc chạy CRUD tích hợp trên server thật;
giới hạn truy cập preview cục bộ của môi trường đã được ghi trong INFRA_DETAILS.md.
