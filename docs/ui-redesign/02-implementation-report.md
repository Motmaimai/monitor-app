# Monitor-App: báo cáo triển khai và kiểm thử giao diện mới

Xem audit và đề xuất thiết kế ở `01-audit-and-proposal.md`.

## 1. Kiến trúc giao diện mới

```
ErpApp
├── AppSider               sidebar thu gọn được, nhóm nghiệp vụ, lọc theo vai trò (apps/navigation.jsx)
├── HeaderContent          breadcrumb · chú thích trạng thái · Auto · theme · fullscreen · chuông cảnh báo · tài khoản
└── Content → AppRouter
    ├── /overview          OverviewModule (mới)
    ├── /infra-map         InfraMapModule (mới)
    ├── /server|ups|switch|nvr|hub              MonitorPanelModule/DataTable (viết lại) + cột theo loại
    ├── /:type/monitor/:ip4                     MonitorItem → DeviceDetailHeader + Tabs theo loại
    └── các route cũ (/, /network, /cctv, /database, /map, /part, /admin, /alter, /settings, ...) giữ nguyên
```

`apps/navigation.jsx` là nguồn duy nhất cho sidebar, breadcrumb và `canAccess()`. Quyền truy cập được ánh xạ đúng theo 3 nhóm route của `AppRouter` (read / create / admin), nên sidebar không bao giờ hiện link mà router không cho vào.

## 2. Component được tạo mới hoặc tái cấu trúc

**Design system (`components/infra/`):**

| Component | Vai trò |
|---|---|
| `status.js` | Quy ước trạng thái (online/warning/offline/unknown), `statusFromPing`, metadata loại thiết bị, `detailPath`, `timeAgo` |
| `DeviceStatusBadge`, `StatusShape` | Trạng thái gồm hình dạng + chữ + tooltip (thời gian phản hồi, thời điểm kiểm tra) |
| `DeviceTypeIcon` | Một bộ icon thống nhất cho 5 loại thiết bị |
| `PageHeader` | Tiêu đề trang, mô tả và các nút thao tác |
| `StatCard` | Ô KPI bấm được để lọc |
| `InfoSection` | Khối nhãn/giá trị, tự ẩn trường không có dữ liệu |
| `EventTimeline` | Dòng thời gian sự kiện |
| `DeviceDetailHeader` | Header trang chi tiết: icon, tên, trạng thái, IP, bộ phận, last seen; các nút Xem trên bản đồ / Ping / Sửa / Đăng nhập NVR |
| `DeviceLocation` | Bộ phận, thứ tự hiển thị, các bản vẽ chứa thiết bị và toạ độ |
| `EmptyState`, `LoadingState`, `ErrorState`, `DataState` | Các trạng thái tải dữ liệu |
| `deviceColumns` | Cột chuẩn cho danh sách thiết bị (trạng thái, tên, IP, bộ phận, last seen, các công tắc) và menu thao tác dòng |
| `useMapsWithIp` | Tìm các bản vẽ chứa một IP (cache 1 phút) |

**Hook:**
- `useInfraOverview`: dữ liệu tổng quan, tự làm mới 30 giây khi bật Auto.
- `useCanAccess`: kiểm tra quyền vào một đường dẫn.

**Module:**
- **`OverviewModule`:**
  - Dải KPI: tổng, Online, Warning, Offline, Unknown (bấm để lọc).
  - Bảng thiết bị cần xử lý: tìm kiếm, lọc theo loại, link tới chi tiết hoặc vị trí trên bản đồ.
  - Phân bổ theo loại (thanh xếp chồng theo trạng thái).
  - Top server theo CPU/RAM, sự kiện gần đây, danh sách bản vẽ.
- **`InfraMapModule`:**
  - `PlanViewport`: zoom, pan, fit, 100%, fullscreen.
  - `MapMarker`: dùng memo, icon theo loại, hình dạng và màu theo trạng thái, nhãn tên, tooltip.
  - `DeviceListPanel`: tìm kiếm, lọc loại/trạng thái, danh sách thiết bị chưa đặt.
  - `DeviceInfoPanel`: thông tin thiết bị, Xem chi tiết, Ping ngay, Xoá khỏi bản vẽ.
  - Chế độ chỉnh vị trí (chỉ admin): kéo marker, đặt thiết bị mới, Lưu/Huỷ, cảnh báo khi còn thay đổi chưa lưu.
- **`MonitorPanelModule/DataTable` (viết lại, dùng cho mọi danh sách):**
  - PageHeader thống nhất; bộ lọc thu gọn có đếm số điều kiện đang lọc.
  - Chọn cột hiển thị (lưu theo từng danh sách), xuất Excel theo cột đang hiện, thanh cuộn ngang thay cho cơ chế co cột.
  - Thêm thao tác "Ping ngay" theo yêu cầu.
- **Trang chi tiết thiết bị:**
  - **Server:** Tổng quan (sức khoẻ, KPI, cảnh báo, service, mở biểu đồ chi tiết) · Phần cứng · Mạng · Lưu trữ · Giám sát (ProcessTable cũ) · Vị trí
  - **UPS:** Trạng thái nguồn · SNMP · Lịch sử · Sự kiện (EventLog trước đây bị comment, nay đã có tab) · Vị trí
  - **Switch:** Cổng (sơ đồ port + bảng interface) · SNMP · Bảng IP/ARP · Vị trí
  - **NVR:** Thiết bị & kênh · Kết nối · Vị trí
  - **Hub:** Kết nối · Vị trí. Có ghi chú rằng Hub chỉ được giám sát bằng ping.

## 3. API và backend đã điều chỉnh (tương thích ngược)

| Thay đổi | Tác động |
|---|---|
| **Mới** `GET /api/infra/overview` (quyền read) | Một request thay cho 5 lần `*/pingAll`. Chỉ đọc ping đã lưu (`.lean()`, chọn đúng trường cần), không ping thêm. Trả về summary, byType, devices (kèm danh sách bản vẽ chứa thiết bị), events, maps |
| `*/pingAll` (server/ups/switch/nvr/hub) lưu thêm `ping.checkedAt`, `ping.lastAliveAt` | Chỉ thêm khoá bên trong Object `ping`, schema không đổi. Response có thêm 2 trường, các trường cũ giữ nguyên |
| `map/pingAll/:key` cập nhật theo `point.$.ping` | Sửa lỗi ghi đè cả mảng `point`, vốn làm mất toạ độ vừa sửa. Response thêm `checkedAt`/`lastAliveAt`. Bản vẽ không tồn tại trả 404 thay vì 500 |
| Index `created` cho `NvrChannelLog`, `UpsEventLog` | Tăng tốc truy vấn sự kiện gần đây |

Không đổi tên hay xoá API nào. Không đổi cơ chế xác thực/phân quyền. Không đổi định dạng lưu toạ độ (`map.point[{ _id, title, ip4, x, y, type, ping }]`). Lưu vị trí dùng đúng API `map/update` hiện có (backend yêu cầu quyền admin).

## 4. Các vấn đề UX/hiệu năng đã xử lý

- **Danh sách thiết bị:** bỏ ping theo từng dòng (N request ICMP, ping lại sau mỗi lần render vì `key={uniqueId()}`). Trạng thái lấy từ `record.ping` có sẵn trong `/list`.
- **Danh sách server:** CPU/RAM/ổ đĩa/lần báo cáo cuối lấy bằng **1 request** `server/processAll`. Danh sách NVR hiện số kênh offline bằng 1 request.
- **View SNMP (UPS/Switch):** bỏ `key={uniqueId()}`, vốn làm remount và gọi lại SNMP sau mỗi lần render.
- **Theme:** bỏ `MonitorContextProvider` lồng trong `MonitorLayout`, nên trang chi tiết theo theme/Auto chung.
- **Typography:** bỏ quy tắc `* { font-weight: 700; font-family: Nunito !important }`, dùng font hệ thống (Segoe UI), số dạng tabular, bo góc 6px.
- **Thông báo:** cảnh báo chuyển từ nút nổi sang chuông ở header.
- **Bản đồ:** zoom/pan cập nhật DOM trực tiếp, không render lại React; bù tỉ lệ marker chỉ khi dừng zoom. Với 800 marker, mỗi bước zoom giảm từ khoảng 165ms xuống mức không thao tác (khoảng 33ms cho 2 khung hình, headless không có GPU).
- **Nhãn loại thiết bị:** `en_us` dịch "switch" thành "Bộ định tuyến" (router, sai nghĩa). Đã dùng key riêng `device_type_*` cho en/vi.
- **`CardPing`:** không crash khi kết quả ping thiếu `times`.

## 5. Kết quả kiểm thử

Chạy app thật (Vite dev) với mock API mô phỏng đúng định dạng response của backend, dùng Playwright.

**Duyệt màn hình** (console/page error và cuộn ngang ngoài ý muốn):
- 1600×900 (dark): Dashboard, Infra map, 5 danh sách thiết bị, 5 trang chi tiết, IT room, IT system, Floor plans, Users: không có lỗi mới.
- 1440×900: table-history, database-history, database-info, part, alter, settings, email, ups/notification, server/process, server/create, ups/update, database, cctv, device, profile: 0 lỗi, không cuộn ngang.
- 1280×800 và 1024×768 (light): overview, infra-map, server list, server detail, ups, admin: 0 lỗi, không cuộn ngang.

**Kiểm thử tương tác** (17/17 đạt):
- Dashboard: lọc theo KPI (Needs attention 10 dòng, Offline 4 dòng).
- Bản đồ:
  - Gọi `map/pingAll`, hiển thị đủ marker.
  - Zoom bằng nút và bằng con lăn, pan, fit.
  - Click marker thì panel phải hiện đúng thiết bị và marker được highlight.
  - Lọc trạng thái thì danh sách đúng và marker còn lại bị làm mờ.
- Chỉnh vị trí: kéo marker, đặt thiết bị mới, Lưu gửi `PATCH map/update` với đúng số điểm. Mọi điểm có `x`/`y` nguyên, `ip4`, `title`, `type`, không lẫn trường tạm.
- Danh sách server: 0 request ping theo dòng. Ẩn cột và vẫn giữ sau khi reload. Thu gọn sidebar (64px).

**Phân quyền:**

| Vai trò | Mục menu | Link chi tiết | Sửa bản đồ | Vào được `/server` |
|---|---|---|---|---|
| readOnly | 7 | 0 | Không | Không |
| createOnly | 17 | 10 | Không | Có |
| admin | 22 | 10 | Có | Có |

**Hiệu năng:** bản vẽ 800 thiết bị tải khoảng 2,2 giây (dev mode). Zoom không làm tăng thời gian khung hình. Chọn marker khoảng 200ms.

**Build production** (`vite build`): thành công.

## 6. Chưa xử lý được và lý do

| Hạng mục | Lý do / đề xuất |
|---|---|
| Biểu đồ trạng thái thiết bị theo thời gian | Backend chỉ lưu ping mới nhất, chưa có lịch sử. Cần collection mới (ví dụ `DeviceStatusLog`, chỉ ghi khi trạng thái thay đổi), nên để bạn quyết định |
| Trạng thái chỉ cập nhật khi có người mở màn hình gọi `pingAll` | Ping đang do frontend kích hoạt. Đề xuất cron backend ping định kỳ, sau đó bỏ việc ping trong `pingAll` |
| Lọc danh sách thiết bị theo trạng thái ở server | `paginatedList` chung xử lý tham số bằng regex, không lọc được trường boolean `ping.alive`. Hiện lọc theo trạng thái có ở Dashboard và bản đồ |
| VLAN, firmware switch; dung lượng HDD/trạng thái ghi hình NVR; serial/runtime UPS dạng trường cố định | Hệ thống không thu thập hoặc không lưu các dữ liệu này, nên không hiển thị dữ liệu tưởng tượng. Dữ liệu SNMP/ISAPI có sẵn vẫn xem được ở các tab tương ứng |
| Trang quản trị (Users, Settings, Email, Alerts) và form thêm/sửa thiết bị | Được hưởng layout, sidebar, breadcrumb và theme mới, nhưng nội dung form chưa được thiết kế lại theo nhóm thông tin. Nên làm ở đợt tiếp theo |
| Lỗi `Cannot read properties of undefined (reading 'src')` ở Canvas cũ (`/`, `/network`) trong môi trường test | Bản code gốc trước thay đổi cũng bị, khả năng do môi trường test cài `@antv/*` không theo lockfile (registry trong lockfile không truy cập được). Cần kiểm tra trên môi trường thật |
| Chưa kiểm thử với backend và MongoDB thật | Môi trường không tải được MongoDB. API mới đã kiểm tra cú pháp và kiểm thử qua mock. Nên chạy thử trên staging trước khi triển khai |

## 7. Cập nhật: Phòng IT, IT System, Device status board

| Trước | Sau |
|---|---|
| `/` – `pages/Dashboard.jsx` → `DashboardModule` (Canvas phòng IT) | `/it-room` – `pages/ItRoom.jsx` → `ItRoomModule`; `/` chuyển hướng tới `/overview` |
| `/network` – `pages/Network.jsx` → `NetworkModule` | `/it-system` – `pages/ItSystem.jsx` → `ItSystemModule`; `/network` chuyển hướng tới `/it-system` |
| `PingModal` (ảnh minh hoạ + thông tin ping) | `components/infra/DeviceQuickModal` |

- **Bản vẽ dùng chung** (`components/infra/plan`): `PlanViewport`, `MapMarker`, `PlanCard`, `PlanStatusPanel`, `usePlanData`, `buildPlanPoints`. Infrastructure Map, Phòng IT và IT System dùng cùng một bộ.
  - Bản vẽ chỉ xem luôn hiện tên thiết bị có sự cố; tên thiết bị bình thường hiện khi zoom ≥ 100% hoặc khi rê chuột.
  - Tự fit lại khi khung đổi kích thước (vào fullscreen, thu gọn sidebar).
- **Phòng IT:**
  - Bản vẽ có marker theo loại/trạng thái.
  - Cảm biến nhiệt độ hiện ngay trên bản vẽ và trong panel; ngưỡng 27/32 °C; cấu hình trong `ItRoomModule/config.js`, giữ nguyên UPS id/OID/offset cũ.
  - Panel gồm số thiết bị theo loại và danh sách cần xử lý (offline trước, sau đó phản hồi chậm).
  - Hàng chỉ số trạng thái và nút toàn màn hình.
- **IT System:**
  - Thẻ cho từng loại thiết bị (icon, số đang phản hồi/tổng, số có sự cố).
  - Sơ đồ toàn nhà máy.
  - Nhóm thiết bị thay cho cây cũ: sự cố lên đầu, mặc định mở nhóm có sự cố, có tìm kiếm.
  - Xếp hạng phản hồi, top server CPU/RAM, ổ đĩa đầy nhất.
  - Bố cục responsive thay cho lưới kéo thả rộng cố định 1790px.
- **Modal xem nhanh:**
  - Header gồm icon loại, tên, trạng thái, bộ phận.
  - Chỉ số IP, thời gian phản hồi, last seen, toạ độ.
  - Các nút Xem chi tiết / Ping ngay / Xem trên bản đồ.
  - Tab theo loại: server có Tài nguyên, NVR có Kênh camera, mọi loại có Lịch sử ping.
- **Đã xoá** vì không còn nơi dùng: `components/MapCanvas`, `components/Temperature`, `components/AnimatedCircle`, `components/MonitorModal/PingModal.jsx`. Gói `@antv/react-g` vẫn giữ trong package.json.
- **Thay đổi hành vi:**
  - Lưới kéo thả tự sắp xếp widget ở `/network` cũ không còn (layout cũ lưu trong localStorage được bỏ qua).
  - Tần suất làm mới: ping server 60 giây (trước 5 giây), trạng thái bản vẽ 30 giây (trước 5 giây), nhiệt độ 30 giây (trước 5 giây).
