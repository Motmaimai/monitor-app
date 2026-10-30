# Monitor-App: audit giao diện và đề xuất thiết kế

> Phase 1 (audit) và Phase 2 (design proposal). Mọi nhận định ở đây đều lấy từ source code hiện tại.
> Kết quả triển khai và kiểm thử nằm trong `02-implementation-report.md`.

## 1. Kiến trúc hiện tại

| Hạng mục | Hiện trạng |
|---|---|
| Stack | React 18 + Vite 4, Ant Design 5 (+ pro-components, pro-layout), Redux (`redux/monitor`, `redux/crud`), React context (`context/monitor`: modal, isAuto, theme, fullscreen) |
| Canvas | `@antv/react-g` + `@antv/g-canvas`, component `components/MapCanvas` (ảnh nền + điểm tròn tại toạ độ x/y), dùng ở `/` (IT room) và `/network` |
| Chart | `@ant-design/plots` (ChartModule), một số SVG tự vẽ (ServerProcessModal, CCTV) |
| API | `request/request.js` (axios). Endpoint CRUD dạng `/:entity/list|read|create|update|delete|listAll|findIp|ping|pingAll` |
| Auth | JWT, vai trò `admin`, `createOnly`, `readOnly` (`router/AppRouter.jsx`); backend kiểm tra bằng `hasPermission` |
| Layout | `ErpApp`: Header chứa **menu ngang** (Dashboard, IT System, Devices, Database, CCTV). Menu quản lý thiết bị nằm trong **dropdown của avatar**. Không có sidebar, không có breadcrumb |

### Nghiệp vụ theo từng màn hình

| Route | Nghiệp vụ | Dữ liệu | Vấn đề UX |
|---|---|---|---|
| `/` | Bản vẽ phòng IT (Canvas) + 2 cảm biến nhiệt độ | `map/findKey/it_room_canvas`, `map/pingAll/:key` mỗi 5 giây | Không zoom/pan, không tìm kiếm, không lọc. Điểm chỉ phân biệt bằng màu, không có tên. Click mở modal ping |
| `/network` | Tổng quan IT: cây thiết bị, top ping, sơ đồ toàn nhà máy, top CPU/RAM/Disk server | `*/pingAll`, `server/processAll` | Lưới kéo thả với chiều rộng cố định 1790px, vỡ layout trên màn hình nhỏ |
| `/device` | 4 cột thiết bị (server/nvr/hub/ups) kèm ping | `*/pingAll` | Trùng lặp với `/network` |
| `/database`, `/cctv` | Tăng trưởng DB/ổ đĩa; tình trạng NVR/kênh camera | table-history, server-process, nvr state/log | Hai màn hình mới nhất, đã khá tốt |
| `/server`, `/ups`, `/switch`, `/nvr`, `/hub` | Danh sách CRUD | `:entity/list` (đã trả về cả `ping` đã lưu) | Năm trang gần như giống hệt nhau. Mỗi dòng gọi riêng `/:entity/ping/:id`, mà `key={uniqueId()}` khiến **mỗi lần render lại ping lại toàn bộ** (N+1 request, mỗi request thực hiện ICMP thật) |
| `/:entity/monitor/:ip4` | Chi tiết thiết bị | Server: server-process. UPS/Switch: SNMP theo `mib_tree` + lịch sử. NVR: ISAPI. Hub: chỉ ping | Không có header thống nhất, không có tab. Server chỉ có biểu đồ, thiếu phần cứng/mạng/lưu trữ |
| `/map` | CRUD bản vẽ + nhập toạ độ điểm bằng tay (x, y số) | `map/*` | Phải đoán toạ độ, không có công cụ đặt điểm trực quan |
| `/alter`, `/settings`, `/email`, `/admin` | Quản trị | | Sai chính tả route `/alter` (giữ nguyên để không vỡ bookmark) |

### Dữ liệu thực tế theo loại thiết bị (model backend)

| Loại | Trường có thật | Không có trong hệ thống (không tự tạo) |
|---|---|---|
| Server | ip4, title, location (số thứ tự), part, mac, uuid, manufacturer, model, serial, sku, memory (memLayout), filesystem (diskLayout), os, hostname/cpu/bios/network/agentVersion/lastSeen (agent v2), `ping` đã lưu. Tài nguyên theo giờ trong `ServerProcess` | Rack/U-position |
| UPS | ip4, title, mac, model, part, cấu hình SNMP (`mib_tree`), lịch sử theo giờ `UpsHistory` (battery, input, output, diagnostics), `UpsEventLog` | Serial (chỉ có khi MIB trả về) |
| Switch | ip4, title, mac, part, `mib_tree`. Danh sách port lấy trực tiếp qua SNMP ifTable (`switch/snmp/table-view`) | VLAN, firmware (không lưu trữ) |
| NVR | ip4, title, part, thông tin thiết bị và kênh qua ISAPI (`nvr/deviceInfo`, `nvr/channel`), `NvrChannelState`/`NvrChannelLog` | Dung lượng HDD (không có API) |
| Hub | ip4, title, part, location, isReport, `ping` | Không có SNMP hay thông số kỹ thuật. Đây là **thiết bị mạng chỉ giám sát bằng ping**, nên giao diện chỉ hiển thị khả năng kết nối |

### Trạng thái thiết bị
- Nguồn duy nhất là kết quả ping lưu trong `ping` của từng thiết bị: `alive` và `time` (ms). Quy ước trong `NoteHeader`: `< 300ms` là bình thường, `≥ 300ms` là cảnh báo, mất ping là mất kết nối.
- Ping không lưu **thời điểm kiểm tra**, nên chưa có "Last seen".
- Lịch sử sự kiện thật: `NvrChannelLog` (kênh camera đổi trạng thái), `UpsEventLog` (log UPS), `Alert` (kết quả ping của danh mục Device, mỗi phút một bản ghi).

## 2. Danh sách vấn đề UX/UI

1. **Điều hướng phân tán:** menu ngang và dropdown avatar, quản lý thiết bị bị ẩn sau avatar. Không có breadcrumb, không biết đang ở đâu.
2. **N+1 ping ở danh sách thiết bị:** mỗi dòng một request ICMP và ping lại sau mỗi lần render. Danh sách chậm và tạo tải lên mạng.
3. **Không có trang tổng quan hạ tầng:** không có tổng số thiết bị theo trạng thái hay theo loại, không có sự kiện gần đây.
4. **Năm màn hình CRUD giống hệt nhau:** không có cột đặc thù (CPU/RAM cho server, ...). Bộ lọc chỉ có IP.
5. **Trạng thái không nhất quán:** chỗ dùng `Tag green/red`, chỗ chấm tròn animation, chỗ chữ "is_alive". Chỉ dựa vào màu.
6. **Canvas chỉ để xem:** không zoom, pan, tìm kiếm hay lọc. Điểm không có nhãn. Toạ độ phải nhập tay trong form.
7. **Lỗi ghi đè toạ độ:** `map/pingAll` đọc toàn bộ mảng `point`, ping xong ghi đè cả mảng. Nếu toạ độ vừa được sửa trong lúc đó thì bị **trả về toạ độ cũ**.
8. **Theme không đồng nhất:** `MonitorLayout` tạo một `MonitorContextProvider` thứ hai, nên trang chi tiết thiết bị không theo theme/auto-refresh chung.
9. **Trang chi tiết:** dùng nút "clone" để quay lại, không có tab, các thông tin trộn chung một khối.
10. **Layout cứng:** `/network` rộng cố định 1790px. Nội dung có lề 48px hai bên và lề trên 30px, lãng phí diện tích.

## 3. Đề xuất thiết kế

### 3.1 Nguyên tắc
- Giữ nền tối/sáng hiện có, chỉnh lại token: bo góc 6px, viền rõ, ít đổ bóng, font `Inter` và số dạng tabular.
- **Màu trạng thái dùng chung một nguồn** (`components/infra/status.js`):

| Trạng thái | Điều kiện (từ `ping`) | Màu | Hình dạng |
|---|---|---|---|
| Online | alive, time < 300ms | xanh lá | chấm tròn |
| Warning | alive, time ≥ 300ms | vàng hổ phách | tam giác |
| Offline | !alive | đỏ | hình vuông |
| Unknown | chưa có dữ liệu ping | xám | chấm rỗng |

  Trạng thái luôn kèm chữ và hình dạng khác nhau, không chỉ dựa vào màu. Critical được dành cho nguồn dữ liệu có ngưỡng (ví dụ server health) và không suy diễn từ ping.

### 3.2 Layout chính
Sidebar thu gọn được, nhóm theo nghiệp vụ, **chỉ chứa các route hiện có** và lọc theo vai trò giống `AppRouter`:

- **Overview:** Dashboard (`/overview`, mới), Infrastructure Map (`/infra-map`, mới), IT Room (`/`), IT System (`/network`), CCTV (`/cctv`), Database (`/database`)
- **Infrastructure:** Servers (+ Server process), UPS (+ thông báo), Switches, NVR, Hubs
- **Database:** Table history, Database history, Database info
- **Administration:** Floor plans (`/map`), Departments (`/part`), Users (`/admin`), Alerts (`/alter`), Settings, Email templates

Header gồm nút thu gọn sidebar, breadcrumb, chú thích trạng thái, chế độ tự cập nhật, theme, fullscreen, chuông thông báo (Alert chưa xem, thay cho nút nổi) và tài khoản.

### 3.3 Dashboard (`/overview`)
Dữ liệu lấy từ API tổng hợp mới `GET /api/infra/overview`. API này **chỉ đọc ping đã lưu, không ping thêm**.
- Dải KPI: tổng thiết bị, Online, Warning, Offline, Unknown.
- Phân bổ theo loại: thanh xếp chồng theo trạng thái cho từng loại.
- Thiết bị đang có vấn đề: bảng các thiết bị offline/warning, link tới chi tiết và tới vị trí trên bản đồ.
- Sự kiện gần đây: kênh NVR đổi trạng thái và log UPS (dữ liệu thật).
- Bản vẽ hạ tầng: mỗi bản vẽ một ô gồm số thiết bị và số thiết bị lỗi, mở ra Infrastructure Map.
- Server: top CPU/RAM lấy từ `server/processAll`.

Biểu đồ trạng thái theo thời gian **chưa làm được**, vì backend không lưu lịch sử ping (chỉ giữ trạng thái mới nhất). Xem mục Backend.

### 3.4 Quản lý thiết bị
- Danh sách lấy trạng thái từ `record.ping` có sẵn trong `/list`, **bỏ ping theo từng dòng**. Thêm nút "Ping ngay" theo yêu cầu, cột hiển thị thời điểm kiểm tra, chọn cột hiển thị, lọc trạng thái.
- Mỗi loại có cột riêng:
  - **Server:** hostname, OS, CPU%, RAM%, ổ đầy nhất, lần báo cáo cuối (gộp 1 request `server/processAll`).
  - **UPS:** model, MAC.
  - **Switch:** MAC.
  - **NVR:** số kênh offline (từ state CCTV).
  - **Hub:** chỉ kết nối.
- Chi tiết thiết bị có header thống nhất: icon loại, tên, IP, trạng thái, bộ phận, thời điểm ping, các nút Ping / Sửa / Xem trên bản đồ / Quay lại. Nội dung chia tab theo loại:
  - **Server:** Tổng quan · Phần cứng · Mạng · Lưu trữ · Giám sát · Vị trí
  - **UPS:** Trạng thái nguồn · SNMP · Lịch sử · Sự kiện · Vị trí
  - **Switch:** Cổng · SNMP · Bảng IP/ARP · Vị trí
  - **NVR:** Thiết bị & kênh · Kết nối · Vị trí
  - **Hub:** Kết nối · Vị trí

### 3.5 Infrastructure Map (`/infra-map`)
- Bố cục 3 cột: danh sách thiết bị (tìm kiếm, lọc loại/trạng thái), bản vẽ, panel chi tiết.
- Bản vẽ giữ nguyên **hệ toạ độ pixel của ảnh** (`map.width`/`height`, `point.x/y`). Zoom, pan, fit và fullscreen dùng transform, nên toạ độ không đổi khi thay đổi kích thước màn hình.
- Marker có icon theo loại, hình dạng và màu theo trạng thái, nhãn tên, tooltip. Marker được `memo` nên chỉ marker nào đổi mới render lại.
- Chế độ chỉnh sửa (chỉ admin, vì `map/update` yêu cầu quyền admin): kéo marker rồi lưu bằng `map/update` với **đúng định dạng `point` hiện có**.
- Các màn hình Canvas cũ (`/`, `/network`) giữ nguyên.

### 3.6 Backend (chỉ thay đổi cần thiết, tương thích ngược)
1. `GET /api/infra/overview` (quyền read): tổng hợp trạng thái mọi loại thiết bị từ ping đã lưu, kèm sự kiện gần đây và tóm tắt bản vẽ. Thay cho 5 lần gọi `pingAll` (mỗi lần lại ping toàn bộ).
2. Lưu thêm `ping.checkedAt` và `ping.lastAliveAt` bên trong Object `ping` khi ping. Không đổi schema, không đổi các trường cũ, có ngay "Last seen".
3. Sửa `map/pingAll` cập nhật ping **theo từng point** (`point.$.ping`) thay vì ghi đè cả mảng, để không mất toạ độ vừa sửa.
4. Chưa làm: lưu lịch sử trạng thái ping theo thời gian (cần collection mới, nên để quyết định sau).
