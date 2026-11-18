# Infrastructure detail UI

## Thay đổi giao diện

- UPS: tóm tắt pin, runtime, nhiệt độ và tải; thông số điện vào/ra gọn theo nhóm;
  cảnh báo thay pin từ giá trị thiết bị, kết quả self-test; lịch sử có phân trang và lọc ngày.
- Biểu đồ UPS: chọn chỉ số và khoảng 24h/7d/30d; timestamp thật, đơn vị rõ ràng,
  xem mẫu bằng chuột hoặc bàn phím; không nối đường qua khoảng thiếu mẫu. Biểu đồ
  dùng tối đa 1000 snapshot trong khoảng chọn, độc lập với pagination của bảng.
- Switch: sơ đồ cổng có tên/ifIndex thật, trạng thái Up/Down/Admin; chọn cổng xem chi tiết;
  tìm kiếm và lọc interface, MAC, tốc độ. Sơ đồ và bảng dùng chung một lần đọc SNMP.
- ARP: tìm IP/MAC/interface, copy IP, sort và phân trang; không tạo key ngẫu nhiên.
- SNMP nâng cao: chọn nhóm để mở dữ liệu; không gọi đồng loạt mọi OID khi mở trang.
- NVR: thống kê kênh online/offline/chưa rõ; search camera/IP/ID, sort, lọc và phân trang;
  mở lịch sử từng camera, lọc ngày, thông tin thiết bị. Dùng chung workspace với modal CCTV.
- Hub: thông tin thiết bị gọn, số liệu kết nối rõ ràng, raw ping log thu gọn mặc định.
- Thao tác chỉnh sửa/bật báo cáo tuân theo role; toggle chỉ cập nhật UI sau khi API xác nhận.
- Nhãn mới có cả tiếng Việt và tiếng Anh; bố cục responsive và màu nền theo theme hiện có.

## Cách lấy dữ liệu

- Loại bỏ shared Redux state khỏi các request ping, lịch sử và detail; tránh hiển thị
  kết quả của thiết bị khác khi chuyển trang hoặc mở nhiều view.
- Dùng request có timeout, abort khi unmount/chuyển thiết bị; polling tuần tự, không chồng
  request. Auto dùng 30 giây cho ping, 60 giây cho SNMP/NVR/trend đang mở, tạm dừng
  polling khi tài liệu bị ẩn. Các tab không hoạt động được unmount.
- Header và phần kết nối dùng cùng một kết quả ping. SNMP/ISAPI là nguồn khác với ICMP:
  ping thành công không có nghĩa đọc được telemetry; lỗi đọc dữ liệu có thông báo riêng.
- Mẫu thiếu hiển thị `—`/chưa rõ. Khi polling lỗi nhưng còn mẫu cũ, ghi rõ đang hiển thị
  lần đọc thành công gần nhất; không gán mất dữ liệu thành 0 hay đánh dấu thành công.

## Backend

- `GET /api/ups/getInfo/:id`: trả kết quả **sau** cập nhật SNMP; giải mã model/ngày test;
  giới hạn timeout/retry và luôn đóng session. Lỗi SNMP trả 503 thay vì báo thành công
  bằng cache. Chỉ trả telemetry, không trả community/credentials.
- `GET /api/ups-history/list`, `/api/ups-event-log/list`: scope theo thiết bị, projection,
  tắt autopopulate, phân trang tối đa 100 và validation ngày/ID. Giữ response `result`
  và `pagination.count/page` tương thích.
- `GET /api/ups-history/trend?ups=<id>&hours=24|168|720`: API mới chỉ đọc, cùng JWT và
  quyền read hiện có, tối đa 1000 mẫu, sắp thứ tự thời gian.
- Switch SNMP table: luôn đóng session cả khi lỗi; không trả success cho lỗi SNMP.
- NVR channels: xử lý danh sách rỗng/một kênh và các trường tùy chọn bị thiếu.
- NVR deviceInfo: đọc song song; vẫn trả thông tin chính nếu storage tùy chọn không hỗ trợ.
- NVR logSearch: hỗ trợ `page/items` với projection/count. Client cũ không gửi pagination
  vẫn nhận mảng cũ; view mới luôn phân trang server.
- Thêm index `ups + created` cho UPS history/events; `nvrId + created` và
  `nvrId + channelId + channelIp + created` cho lịch sử camera.

Không thay scheduler, chính sách xóa dữ liệu hay cấu hình thiết bị thật. Không thêm dependency.
Cần triển khai backend lẫn frontend và bảo đảm các index được tạo khi đưa lên server.

## Kiểm thử và giới hạn

```sh
node --test backend/tests/database-module.test.js backend/tests/cron-nvr.test.js backend/tests/infra-detail.test.js server-agent/tests/trackingTables.test.js frontend/tests/database-excel.test.cjs frontend/tests/infra-detail.test.cjs
```

Kiểm thử mới bao gồm đơn vị SNMP, thiếu dữ liệu, ánh xạ cổng thật, timestamp/gap biểu đồ,
lỗi SNMP/đóng session, kết quả UPS mới, NVR singleton/metadata thiếu, pagination/scoping,
giới hạn số mẫu và nhãn song ngữ. Controller tests dùng model/SNMP giả lập, không gọi thiết bị thật.

Kết quả: **44/44 kiểm thử đạt**, lint các file thay đổi không lỗi/cảnh báo, build
production thành công. Vite vẫn cảnh báo một số bundle thư viện hiện có lớn hơn 500 KB.

Fixture UI tách riêng tại `frontend/tests/infra-preview/`, không được import bởi route/build
production. Có thể chạy từ frontend bằng `node tests/infra-preview/server.mjs`, rồi mở
`http://127.0.0.1:4177/tests/infra-preview/index.html` để thử desktop/tablet, theme và ngôn ngữ.
`node tests/infra-preview/build-file-preview.mjs` tạo bản HTML kiểm thử ngoại tuyến.

Trong phiên này, trình duyệt kiểm thử không truy cập được server localhost; chính sách
trình duyệt cũng không cho mở file preview. Vì vậy **chưa xác nhận trực quan bằng screenshot**
hoặc tương tác browser. Không thay đổi chính sách bảo mật để vượt giới hạn này.
Chưa chạy tích hợp trên MongoDB hoặc UPS/Switch/NVR/Hub production.

## Đồng bộ trang thêm mới và chỉnh sửa

- Server, UPS, Switch, NVR, Hub dùng chung InfrastructureEditor: tiêu đề đúng thiết bị,
  thao tác Lưu/Hủy ở đầu và cuối form, loading/disabled khi lưu, cuộn đến lỗi nhập liệu.
- Trường thông tin được nhóm thành các khối nhận diện, SNMP, truy cập, báo cáo và OID;
  bố cục một cột trên điện thoại, hai cột trên desktop, hỗ trợ theme sáng/tối.
- Dùng chung InfrastructureDeviceForm và SnmpOidEditor, giữ tên trường, trường bắt
  buộc, giá trị mặc định và API hiện có. Công tắc isReport bind qua checked nên hiển
  thị đúng false; mật khẩu che mặc định. Không còn log record chứa tài khoản ra console.
- OID có nút xóa nằm trong dòng, layout co giãn và cấu hình cột Table mở đúng khi sửa.
  Bỏ thao tác tự click thêm OID trống lúc mount; hai OID mặc định vẫn giữ khi tạo mới.
- Không thay API/backend. Chưa thực hiện thao tác lưu thiết bị lên server thật.
- Kiểm tra: 16/16 test frontend liên quan đạt; ESLint các file thay đổi không lỗi/cảnh
  báo; build production thành công. Các test form kiểm tra trường bắt buộc, isReport
  false, cấu hình Table đã lưu và thao tác thêm/xóa OID. Chưa xác nhận trực quan bằng browser.

## Trang chi tiết Server và bỏ Server resources độc lập

- Gỡ page/module/menu `/server/process`; URL cũ chuyển về `/server`. Menu Servers
  truy cập thẳng danh sách. Giữ model/API ServerProcess và dữ liệu agent hiện có.
- Chi tiết server dùng một nguồn snapshot mới nhất chung cho các tab; phân biệt
  không có snapshot với lỗi tải. Trạng thái ping trong header ghi rõ là kiểm tra kết nối,
  không phải thời gian nhận dữ liệu agent.
- Tổng quan/Monitoring dùng KPI snapshot mới nhất: CPU, RAM, ổ dùng nhiều nhất,
  thời điểm nhận. Snapshot quá 2h có nhắc dữ liệu cũ; không hiển thị thiếu metric thành 0.
- Biểu đồ CPU/RAM 250px cạnh nhau, trục phần trăm cố định 0–100, giữ số thập phân,
  thứ tự thời gian tăng dần. Biểu đồ ổ đĩa dùng bộ chọn mount, không tạo một chart lớn
  cho mỗi ổ. Cấu hình này hỗ trợ theme và bàn phím thông qua TelemetryChart hiện có.
- Bộ lọc 24h/7d/30d và khoảng tùy chọn đặt phía trên; giới hạn 366 ngày. Có nút xem
  ngày chứa snapshot gần nhất cho server đã lâu không gửi dữ liệu. Khoảng nhanh
  được backend tính lại mỗi lần poll; khoảng tùy chọn giữ mốc đã chọn.
- Biểu đồ lấy toàn cửa sổ đã chọn qua report, độc lập với phân trang bảng. CPU/RAM
  tổng hợp trung bình theo giờ (theo ngày khi >31 ngày); ổ đĩa dùng mẫu cuối bucket,
  có chú thích rõ. Khoảng thiếu metric được ngắt đường; không tạo điểm 0 thay thế.
- Bảng lịch sử 20 dòng mặc định, tối đa 100, viewport 420px; mở rộng snapshot để xem
  dung lượng từng mount, lưu lượng mạng và service. Không còn gán ổ C/D theo index
  hoặc mũi tên xanh cho tăng dung lượng sử dụng. Xuất Excel ghi rõ chỉ trang hiện tại.
- Endpoint JWT/read mới: GET `/server-process/telemetry/:ip4` trả `{snapshot:null}`
  khi chưa có dữ liệu; GET `/server-process/resource-history` kiểm tra IPv4 chính xác,
  khoảng thời gian và phân trang, chỉ chọn trường dùng trên UI. Endpoint report giữ
  tương thích và thêm `hours=24|168|720`. Không thay schema, không cần migration.
- API, nguồn dữ liệu và export không ghi thử lên server thật. Frontend mới cần backend
  được cập nhật/restart để có hai endpoint này.
- Test bổ sung: validation API, lọc đúng IP, giới hạn payload, cửa sổ report, dữ liệu thiếu,
  định danh ổ theo mount, series theo thời gian, ngắt đoạn, giữ phần thập phân và query
  biểu đồ độc lập phân trang. Kiểm thử dùng model doubles và React server rendering;
  chưa kiểm tra browser/thiết bị/MongoDB thật do giới hạn preview đã ghi phía trên.
- Khi chạy hồi quy, test router Alert Center cần cập nhật theo việc gộp route vào appApi;
  đồng thời giữ giới hạn sửa rule cho admin/staffAdmin, không mở quyền đó cho staff.
- Kết quả cuối: 89/89 kiểm thử đạt, lint các file giao diện thay đổi không lỗi/cảnh báo,
  build production thành công. Vẫn có các bundle lớn của những phần khác trong ứng dụng.

## Đồng bộ trạng thái Server và nguồn thu thập ổ đĩa

- Trước đây list đọc Server.ping đã lưu, còn DeviceConnection dùng common/pingIp
  trực tiếp và không lưu. List mới kiểm tra các server thuộc trang hiện tại, chờ lưu
  kết quả rồi trả dữ liệu. Chi tiết dùng GET `/server/reachability/:ip4?fresh=1`, cùng
  service với list, server/ping và server/pingAll.
- Service giới hạn 10 ping đồng thời, timeout 2 giây, dùng lại kết quả trong 30 giây
  và gom request trùng IP trong một tiến trình. Kết quả được lưu vào Server.ping với
  checkedAt/lastAliveAt, không thay updated/lastSeen của inventory agent. Lỗi collector
  là Unknown, không giả định Offline. CAS theo checkedAt tránh ghi đè kết quả mới.
- Các record trùng IP được trả cùng một observation trong một response; cập nhật
  reachability theo IP không xóa/merge record hay UUID. Thêm index không unique
  Server `{ip4:1,removed:1}` hỗ trợ lookup/update. Không backfill dữ liệu lịch sử.
- Snapshot tài nguyên trên list làm mới theo Auto, có hủy request và dừng polling khi
  tab trình duyệt ẩn. Trạng thái list được kiểm tra khi tải/làm mới trang dữ liệu;
  timestamps thể hiện tuổi của kết quả, không đồng nhất ping với agent heartbeat.
- Agent 2.0.2 đọc disk bằng DriveInfo trước WMIC/CIM, giữ định dạng cũ và bổ sung
  collectorStatus.disk. Backend schema/projection nhận metadata; UI cảnh báo khi
  nguồn disk thất bại. Snapshot cũ null vẫn giữ nguyên, chờ snapshot mới sau cập nhật.
- Kiểm thử thực tế chỉ đọc ổ đĩa trên máy kiểm tra; không gửi snapshot lên backend
  thật hay chỉnh database production. Test API/model dùng doubles và schema validation.
- Kết quả: 108/108 kiểm thử hồi quy đạt; lint các file UI thay đổi sạch, kiểm tra cú pháp
  backend/agent đạt, frontend build production thành công. Đã đóng gói và kiểm tra
  archive Agent 2.0.2 có collector DriveInfo và collectorStatus mới. Cần restart backend,
  thay agent và chạy Snapshot tài nguyên để nhận dữ liệu mới; chưa tự triển khai lên máy thật.
