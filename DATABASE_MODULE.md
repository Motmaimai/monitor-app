# Database module: audit và triển khai

## Cập nhật: hợp nhất giao diện và trạng thái đồng bộ

- Gỡ menu và trang độc lập `database-history`, `table-history`; URL cũ chuyển về
  `/database`. Giữ API/model lịch sử vì agent, modal và biểu đồ vẫn sử dụng.
- Danh sách, modal và KPI dùng cùng snapshot view: lần nhận mới nhất giữa
  `DatabaseInfo.updated` và `TableHistory.created` của đúng tên bảng, bỏ qua lịch sử removed.
- Khi history mới hơn snapshot hiện tại, view cũng lấy các số liệu tương ứng từ
  history để tránh ghép thời gian mới với số liệu cũ. Không ghi lại lịch sử MongoDB.
- Bộ lọc 24h, sắp xếp và phân trang chạy sau khi xác định thời điểm đồng bộ hiệu lực.
- Mở/làm mới modal đồng thời cập nhật danh sách và KPI phía sau.
- Kiểm thử thêm các trường hợp timestamp cũ, history mới hơn/cũ hơn hoặc không tồn tại.

## Phạm vi đã xác nhận

CSV mẫu chỉ dùng đối chiếu. Dữ liệu thật do `server-agent` đọc từ file SQL Server
và gửi vào backend. Không coi mỗi lần nhận snapshot là một lần xuất Excel/upload file.

Repository không có AGENTS.md áp dụng. Context Mode được phát hiện nhưng chỉ cung cấp
công cụ chẩn đoán, không có công cụ search/execute/index để dùng cho đợt refactor này.
Các tìm kiếm được giới hạn theo module, route và dependency.

## Kết quả audit

| Thành phần | Hành vi thực tế |
| --- | --- |
| `DatabaseInfo` | Snapshot hiện tại theo `tableName`, `numberRow`, `totalSpace`, `usedSpace`, `updated`, `created` |
| `TableHistory` | Lịch sử snapshot, thêm `name`, `dateCheck`, `fileCheck`; dung lượng gốc theo KB |
| `DatabaseHistory` | Tham chiếu bản ghi trước/sau; giữ model, dữ liệu và API hiện có |
| Agent | Theo dõi `tracking_tables_*.csv`, bỏ hai dòng đầu, đọc cột 0/1/4/5, gửi history và current snapshot |
| Export Excel | Thao tác trên frontend, sheet `table-history`, file `table-history.xlsx`, dữ liệu trang hiện tại |
| File storage | Chưa có luồng upload/lưu file CSV/XLSX gốc cho Database module |
| Quyền | API quản trị đi qua JWT và `hasPermission('read')`; agent có các API ingest cũ dưới `/api-public` |

Những vấn đề đã tìm thấy: UI tập trung vào biểu đồ thay vì quản lý dữ liệu; cấu hình
tìm kiếm lịch sử dùng nhầm `ip4`; `updated` không đổi khi upsert; API generic không
giới hạn page size hoặc allowlist sort/filter; fallback agent có thể đánh dấu hoàn tất
khi gửi lỗi; checkpoint batch chưa được lưu sau từng lần xác nhận; stream nguồn thiếu
xử lý lỗi; archive cục bộ có nguy cơ ghi đè; retry có thể tạo lịch sử trùng.

## Chức năng loại bỏ

- Check Capacity và Check Capacity Multi: modal, menu/action handler, request helper,
  Redux action/state/selector/type, monitor context và controller.
- Gỡ cả route private và public của `/table-history/capacity-check` và
  `/table-history/capacity-check-multi`.
- Không gỡ các chức năng dung lượng UPS, server/disk, tăng trưởng bảng hoặc helper dùng chung.
- Không xóa hay migrate dữ liệu MongoDB hiện có.

## UI/UX mới

`/database` và `/database-info` dùng cùng workspace quản trị:

- Tổng số bảng, bảng nhận trong 24h, tổng số dòng, dung lượng đã dùng, lần đồng bộ gần nhất.
- Bảng quản trị: search debounce, lọc độ mới snapshot, sort, server pagination tối đa
  100 dòng/trang, ẩn/hiện cột, refresh, loading/empty/error.
- Modal chi tiết và URL chi tiết cũ: thông tin bảng, lịch sử snapshot theo ngày,
  search file nguồn, sort/pagination và xuất trang hiện tại.
- Lịch sử nguồn lấy từ `fileCheck`, có search file và lọc thời điểm backend nhận dữ liệu.
- Tab tăng trưởng giữ các nghiệp vụ theo bảng/server/tháng, tải khi mở tab; xử lý lỗi
  tải dữ liệu và tránh cập nhật state sau unmount.
- Không tạo KPI về DB online/offline, host, loại DB, export thành công/thất bại hoặc
  kích thước file vì schema hiện không cung cấp các dữ liệu đó.

Mốc 24h mô tả độ mới của dữ liệu nhận, không kết luận DB mất kết nối.

## Backend API

Giữ response tương thích `success`, `result`, `pagination.page/count/pages` và thêm
`limit/total` trong pagination; không thay format của client cũ.

| API | Thay đổi |
| --- | --- |
| `GET /api/database-info/list` | Aggregate snapshot hiệu lực, projection, search literal, status recent/stale, sort allowlist, phân trang 1..100 |
| `GET /api/database-info/overview` | Aggregate các KPI từ snapshot thật |
| `GET /api/database-info/sources` | Aggregate nguồn theo file/ngày kiểm tra, scope theo bảng, date range, phân trang phía server |
| `GET /api/table-history/list` | Scope tên bảng/file, q, date range; hỗ trợ `created[]` epoch của client cũ; bounded pagination |
| Agent `database-info/upsert`, `upsert-many` | Validate/whitelist snapshot; cập nhật `updated`; deduplicate tên trong batch |
| Agent `table-history/create`, `create-many` | Validate trước write; khóa idempotency cho snapshot mới |

Index bổ sung:

- DatabaseInfo: `{ removed: 1, updated: -1 }`.
- TableHistory: `{ fileCheck: 1, name: 1, dateCheck: 1 }`.
- TableHistory: `{ ingestKey: 1 }`, unique + sparse. Bản ghi cũ không có ingestKey vẫn hợp lệ.

`ingestKey` được hash từ tên file, ngày kiểm tra, tên bảng và ba số liệu. Nó chỉ được
gán cho import mới, không thay đổi bản ghi cũ. Không deduplicate dữ liệu cũ tự động.

## Agent sau thay đổi

1. Giữ scheduler, file watcher và mapping cột CSV hiện có.
2. Giới hạn file 32 MB/100.000 dòng, kiểm tra dữ liệu rỗng/sai và file còn đang ghi.
3. Gửi theo batch hoặc fallback từng dòng, giới hạn concurrency.
4. Chỉ checkpoint những dòng/batch backend đã xác nhận `success: true`.
5. Lỗi mạng giữ nguyên file/checkpoint; backoff tăng từ 10 phút tới tối đa 6 giờ.
6. Scan tiếp tục thử lại sau backoff; không loại bỏ file chưa hoàn thành khỏi state.
7. Chỉ đánh dấu done sau khi cả history và current snapshot được xác nhận.
8. Archive cục bộ nếu cấu hình sẵn bật; không ghi đè file archive đã tồn tại.

Không thêm scheduler xuất XLSX hằng ngày. Không thay thế nguồn sinh CSV bên ngoài.

## Excel

Tách helper xuất trang để dùng chung với `TableInfoModal` và chi tiết mới. Giữ:

- Sheet: `table-history`; filename: `table-history.xlsx`.
- Các cột theo thứ tự: `created`, `name`, `numberRow`, `totalSpace`, `usedSpace`, `status`.
- Tiêu đề qua các key dịch cũ; số dòng, thời gian, quy đổi KB và text biến động như cũ.
- Tùy chọn `str2Percent: true` và exporter `antd-table-saveas-excel` hiện có.
- Chỉ xuất trang đang hiển thị, không tải cả collection vào RAM; trang rỗng không xuất file.

Không thêm sheet/cột nghiệp vụ. Chưa có đối chiếu workbook mẫu XLSX hoặc kiểm thử
download Excel trực tiếp qua browser. Kiểm thử hiện xác nhận cấu trúc/tham số truyền vào exporter.

## Bảo mật và triển khai

API quản trị mới sử dụng JWT và quyền read hiện có. Tên file chỉ là thông tin nguồn,
không được đưa thành đường dẫn để đọc/tải file tùy ý. Không có download API giả.

Để bảo vệ thêm các route ingest cũ, cấu hình cùng một `DATABASE_AGENT_KEY` trong môi
trường backend và server-agent. Agent gửi header `x-database-agent-key`, backend so
sánh digest bằng timingSafeEqual. Không lưu hoặc hiển thị key trong UI/log.

Chỉ bật key sau khi đã cấu hình các agent, vì agent cũ không gửi header sẽ nhận 401.
Nếu chưa cấu hình key, protocol public cũ vẫn hoạt động để không ngắt thu thập dữ liệu.
Đây là chế độ tương thích, không phải xác thực bắt buộc mặc định.

Triển khai cả backend lẫn server-agent để có checkpoint + idempotency đầy đủ. Cần bảo
đảm unique sparse index đã được tạo; không tự chạy index migration trên production
trong phiên này. Build frontend theo hướng dẫn trong RUNNING.md.

## File thay đổi theo nhóm

- Backend: `databaseInfoController/{index,management,upsert,upsertMany}.js`,
  `tableHistoryController/{index,list,create,createMany}.js`, hai controller Capacity bị xóa.
- API/model: `routes/appRoutes/{appApi,publicApi}.js`,
  `models/appModels/{DatabaseInfo,TableHistory}.js`, `middlewares/databaseAgent.js`,
  `utils/{databaseQuery,databaseIngest}.js`.
- Frontend: `modules/DatabaseModule/` (workspace, detail, catalog, source history,
  growth, formatters, data hook, Excel helper và CSS), wrapper trang DatabaseInfo/
  TableHistoryDetail, TableHistory menu/search, `TableInfoModal` dùng chung exporter.
- Cleanup: `context/monitor`, `redux/monitor`, `request/request.js`,
  `MonitorPanelModule/DataTable.jsx`, `TableHistoryDataTableModule`; hai modal Capacity bị xóa.
- Agent: `server-agent/src/{api.js,jobs/trackingTables.js}`.
- Tests: `backend/tests/database-module.test.js`,
  `server-agent/tests/trackingTables.test.js`, `frontend/tests/database-excel.test.cjs`.

## Kiểm thử

```sh
node --test backend/tests/database-module.test.js backend/tests/cron-nvr.test.js server-agent/tests/trackingTables.test.js frontend/tests/database-excel.test.cjs
```

Kết quả: 29/29 kiểm thử đạt, gồm 24 kiểm thử Database/agent/Excel và 5 kiểm thử hồi quy NVR.
Đã chạy lint phần Database mới và các file cleanup liên quan, không lỗi/cảnh báo.
Đã kiểm tra cú pháp backend/agent. Build frontend production thành công; có cảnh báo
chunk lớn từ các bundle thư viện hiện có.

## Giới hạn còn lại

- Không có MongoDB/test server hoặc agent production được dùng trong phiên kiểm thử;
  controller tests dùng model giả lập, không chứng minh hoạt động/index/performance trên dữ liệu thật.
- Không có lưu file gốc/metadata export/task logs trên server trong kiến trúc hiện tại.
  Vì vậy chưa triển khai archive XLSX, upload/download/retry export hoặc scheduler XLSX mới.
- Schema hiện định danh snapshot theo tên bảng toàn cục, không phân biệt database/host.
  Không tự bổ sung host/database hoặc suy ra từ tên file mẫu.
- Thời điểm `updated` lưu trong bản ghi cũ có thể không phản ánh lần nhận cuối;
  snapshot view đối chiếu với history mới nhất khi đọc, không sửa giả lịch sử thời gian.
- Các API tăng trưởng giữ nguyên quy tắc tổng hợp nghiệp vụ hiện có, kể cả cách cộng
  nhiều snapshot trong ngày. Không tự đổi cách tính khi chưa có xác nhận nghiệp vụ.
- Build vẫn có thể cảnh báo chunk lớn từ các thư viện/biểu đồ hiện có; không thêm dependency.
- Chưa kiểm thử giao diện và file tải thực tế trong browser có đăng nhập.

## Hợp nhất điều hướng Database

Giữ duy nhất giao diện `/database`. Đã bỏ menu và page wrapper `/database-info`
sau khi xác nhận cả hai cùng render DatabaseModule. URL cũ `/database-info`,
`/database-history`, `/table-history` chuyển về `/database`. Chi tiết bảng dùng
`/database/table-name/:tableName`; URL chi tiết cũ chuyển hướng và giữ tên bảng.
API `/api/database-info/*` vẫn được sử dụng cho dữ liệu và đồng bộ agent.

