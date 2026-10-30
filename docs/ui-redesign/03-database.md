# Mục Database: phân tích và thiết kế lại

## Đánh giá hiện trạng

| Trang / chức năng | Nghiệp vụ thực tế | Quyết định |
|---|---|---|
| `/table-history` (+ create/update/detail) | CRUD trên snapshot thô do agent nhập từ CSV, khoảng 600 dòng/ngày | **Xoá.** Dữ liệu tự động mà cho thêm/sửa/xoá tay là sai nghiệp vụ và có thể làm hỏng lịch sử |
| Check Capacity / Check Capacity Multi | So các snapshot liên tiếp của bảng được chọn, tìm lần **giảm số dòng**, ghi vào DatabaseHistory | **Xoá.** Chờ cứng 10 giây, kết quả có thể thiếu, mỗi lần chạy ghi trùng. Thay bằng phát hiện bất thường tự động trên mọi bảng |
| `/database-history` | Danh sách kết quả của Check Capacity | **Xoá** (không còn nguồn tạo dữ liệu mới) |
| `/database-info` | Trạng thái mới nhất mỗi bảng (bảng thô) | **Thay** bằng Danh mục bảng |
| `/database-info/table-name/:name` | Lịch sử một bảng | **Thay** bằng Chi tiết bảng |
| `/database` | Bảng tăng nhanh hôm nay, tăng trưởng ổ đĩa server, top tháng | **Làm lại** thành Tổng quan dung lượng |

URL cũ được chuyển hướng: `/table-history` và `/database-info` tới `/database/tables`; `/database-info/table-name/:t` tới `/database/tables/:t`; `/database-history` tới `/database`.

## Màn hình mới

1. **Tổng quan dung lượng** (`/database`):
   - KPI: đã dùng / đã cấp phát, số bảng và số dòng, tăng 24h / 7 ngày, tăng trung bình/ngày, dự báo sau 90 ngày.
   - Xu hướng dung lượng toàn database 30/90/180/365 ngày và thay đổi theo ngày.
   - Bảng tăng nhanh nhất (24h / 7 ngày / 30 ngày); bảng lớn nhất kèm tỉ trọng (10 bảng lớn nhất chiếm bao nhiêu %).
   - **Cảnh báo dữ liệu** tự động.
   - Dung lượng ổ đĩa server: ổ đầy nhất, mức tăng hôm nay, ước tính số ngày đến khi đầy.
   - Cảnh báo khi quá 36 giờ không có file tracking_tables mới (agent hoặc job xuất file bị lỗi).
2. **Danh mục bảng** (`/database/tables`):
   - Tìm kiếm; lọc theo loại cảnh báo; sắp xếp mọi cột.
   - Các cột: dung lượng + tỉ trọng, số dòng, tăng 24h/7/30 ngày, số dòng thay đổi trong 24h, xu hướng 30 ngày, kích thước trung bình/dòng, dung lượng cấp phát chưa dùng.
   - Xuất Excel.
3. **Chi tiết bảng** (`/database/tables/:name`):
   - KPI và dự báo 90 ngày.
   - Biểu đồ dung lượng, số dòng và thay đổi theo ngày.
   - Bảng snapshot theo ngày, đánh dấu những ngày bị giảm số dòng.

### Cảnh báo dữ liệu (thay cho Check Capacity)

| Cảnh báo | Điều kiện |
|---|---|
| Giảm số dòng | rows (snapshot mới nhất) < rows (snapshot ngày trước) |
| Tăng đột biến | tăng 24h > 100 MB **và** > 3 lần mức tăng trung bình/ngày của 30 ngày |
| Giảm dung lượng | dung lượng dùng giảm hơn 5% so với ngày trước |
| Bảng mới | không có trong snapshot 7 ngày trước |
| Bảng bị xoá | có ở snapshot ngày trước nhưng không có ở snapshot mới nhất |
| Cấp phát chưa dùng | phần cấp phát chưa dùng > 1 GB và > 30% |

Ngưỡng nằm trong `backend/controllers/appControllers/databaseController/tables.js`.

## API

Bổ sung 3 API **chỉ đọc**, quyền `read`. Không ghi dữ liệu, không đổi schema:

| API | Nội dung |
|---|---|
| `GET /api/database/overview?days=90` | Tổng dung lượng database theo ngày (tối đa 730 ngày) |
| `GET /api/database/tables` | Trạng thái mới nhất từng bảng, tăng 1/7/30 ngày (dung lượng và số dòng), tỉ trọng, xu hướng 30 snapshot, cảnh báo, bảng bị xoá |
| `GET /api/database/tables/:name/history?days=180` | Lịch sử một bảng theo ngày |

- **Snapshot:** mỗi file `tracking_tables_*.csv` (`fileCheck`) là một snapshot; mỗi ngày lấy snapshot cuối.
- **File bị nhập lặp:** bản agent cũ có thể nhập trùng một file. Với mỗi cặp (file, bảng), API chỉ lấy lượt nhập cuối (các dòng nằm trong 5 phút), nên không cộng đôi.
- **Đơn vị:** CSV lưu KB (`UsedSpaceKB`/`TotalSpaceKB`); API mới trả **byte** (`usedBytes`, `totalBytes`).
- **Đã gỡ:** route `table-history/capacity-check` và `capacity-check-multi` (cả `api` và `api-public`) cùng controller của chúng.
- **Giữ nguyên:** CRUD `table-history/*`, `database-history/*`, `database-info/*`, `table-history/create-many`, `top-table-change*` để không ảnh hưởng agent/ứng dụng khác. Collection DatabaseHistory cũ giữ nguyên dữ liệu.

## Hạn chế

- Số ngày đến khi đầy của ổ đĩa server là **ước tính thận trọng**. API `change-disk-today` chỉ có mức tăng gộp mọi ổ, nên giả định toàn bộ mức tăng dồn vào ổ đầy nhất.
- Chưa có dung lượng ổ chứa file dữ liệu SQL Server (data/log), nên chưa tính được "database sẽ đầy ổ sau N ngày". Muốn có cần agent thu thập thêm, hoặc cấu hình server/ổ chứa database.
