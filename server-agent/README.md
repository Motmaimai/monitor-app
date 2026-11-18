# Server Monitor Agent (v2)

## Bản 2.0.3 — bỏ xuất CSV cục bộ

- Loại bỏ job xuất CSV CPU/RAM, lịch xuất hằng ngày/xuất bù, chọn thư mục và nút mở
  thư mục CSV. Các tùy chọn xuất CSV cũ bị bỏ qua khi đọc cấu hình và được gỡ khi lưu lại.
- Vẫn ghi log CPU/RAM dạng JSON, thu thập disk/snapshot và đọc `tracking_tables_*.csv`
  để gửi dữ liệu database. Không xóa các file CSV đã xuất trước đây.
- Bản chạy trực tiếp mới: `dist-agent-2.0.3/win-unpacked/Server Monitor Agent.exe`.
  Thoát agent cũ ở khay hệ thống trước khi mở bản mới; giữ nguyên toàn bộ thư mục
  win-unpacked khi sao chép. Các hướng dẫn 2.0.2 bên dưới là lịch sử sửa disk.
- Kiểm tra: `node --test tests/localLog.test.js tests/disks.test.js tests/trackingTables.test.js`
  đạt 16/16; không cần sửa backend cho lần bỏ tính năng này.

## Bản 2.0.2 — khắc phục disk null trên Windows

- `node-disk-info` gọi WMIC, có thể thất bại trên Windows mới. Collector Windows mới
  ưu tiên PowerShell gọi `.NET System.IO.DriveInfo` (không cần quyền WMI), dự phòng
  CIM, systeminformation và collector cũ. Tiến trình PowerShell chạy ẩn, có timeout.
- Giữ định dạng `disk[]` và đơn vị byte: `_mounted`, `_blocks`, `_used`, `_available`,
  `_capacity`, `_filesystem`. Ổ local có marker `Local Fixed Disk` tương thích UI cũ.
- `collectorStatus.disk` ghi nhận nguồn/thời gian/lỗi. Nếu tất cả nguồn thất bại, giữ
  `disk:null` kèm lỗi rõ ràng; job Snapshot hiển thị cảnh báo dù CPU/RAM gửi thành công.
  Backend ServerProcess nhận trường chẩn đoán mới; chi tiết server hiển thị lỗi collector.
- Đã thử đọc trực tiếp trên máy kiểm tra: WMIC không khả dụng và CIM bị từ chối; nguồn
  DriveInfo đọc thành công C:, D:, E: với dung lượng/sử dụng/trống hợp lệ.
- Bản chạy trực tiếp: `dist-csv-2.0.2/win-unpacked/Server Monitor Agent.exe`. Cập nhật
  backend trước, thoát agent cũ ở khay hệ thống rồi chạy 2.0.2 và bấm **Chạy ngay** tại
  **Snapshot tài nguyên**. Làm mới trang web sau khi snapshot gửi thành công.
- Không sửa các snapshot cũ `disk:null`: không thể khôi phục số đo quá khứ bằng dữ
  liệu hiện tại. Bản hiện tại 2.0.3 giữ sửa lỗi disk, đã bỏ phần xuất CSV cục bộ.

Đã xác nhận archive bản chạy trực tiếp chứa version 2.0.2, collector DriveInfo và
payload collectorStatus. Bộ hồi quy toàn project đạt 108/108 test; không sửa dữ liệu
MongoDB thực tế trong quá trình kiểm thử.

Gộp 2 ứng dụng cũ thành 1:

| Bản cũ | Chức năng | Trong server-agent |
|---|---|---|
| `server-monitor` | Gửi thông tin phần cứng (`/server/system`) lúc khởi động, gửi CPU/RAM/Disk (`/server-process/create`) mỗi giờ | `src/collectors/serverInfo.js`, `src/collectors/process.js` |
| `get-cpuInfo` | Theo dõi `logs/tracking_tables_*.csv` → `/table-history/create` + `/database-info/upsert`; log CPU/RAM JSON cục bộ 30 phút/lần, `fsSize` 07:45 | `src/jobs/trackingTables.js`, `src/jobs/localLog.js` |

Agent chạy được theo 2 cách, dùng chung một lõi (`src/agent.js`):

- **Electron** (`npm start`, hoặc file cài đặt `.exe`): biểu tượng dưới khay hệ thống, cửa sổ cấu hình + trạng thái job + nhật ký, tự chạy khi đăng nhập.
- **Headless** (`npm run headless` / `npm run pm2`): cho server không đăng nhập desktop, Windows Server 2012 R2 (Electron 28 không hỗ trợ), hoặc Linux.

## Cài đặt

```bash
npm install
npm start                 # chạy thử giao diện
npm run dist              # build bộ cài Windows (NSIS) vào dist/
```

Headless:

```bash
npm install --omit=dev    # không tải Electron
npm run once              # thu thập + gửi 1 lần để kiểm tra cấu hình
npm run pm2               # chạy nền bằng PM2 (cần cài pm2 global)
```

## Cấu hình

Bản Electron lưu tại `%APPDATA%\server-agent\config.json` (sửa trên giao diện).
Bản headless lưu tại `server-agent/data/config.json` (hoặc thư mục `AGENT_DATA_DIR`).
Lần chạy đầu, nếu chưa có file cấu hình, agent đọc `API_URL` (và `TRACKING_DIR`) từ `.env` / biến môi trường,
chấp nhận cả dạng `http://host:8888` (server-monitor) lẫn `http://host:8001/api-public` (get-cpuInfo).

| Khoá | Mặc định | Ý nghĩa |
|---|---|---|
| `apiUrl` | `http://localhost:8888` | Backend, không kèm `/api-public` |
| `processCron` | `0 * * * *` | Gửi snapshot tài nguyên (giữ nhịp 1 giờ như bản cũ) |
| `serverInfoCron` | `15 6 * * *` | Cập nhật thông tin phần cứng (ngoài lần chạy lúc khởi động) |
| `cpuSampleSeconds` | `60` | Chu kỳ lấy mẫu CPU để tính trung bình + đỉnh |
| `trackingDir` | (trống) | Thư mục chứa `tracking_tables_*.csv`, ví dụ `E:\Projects\monitor-app\get-cpuInfo\logs` |
| `archiveProcessedCsv` | `false` | Chuyển CSV đã xử lý sang `backups/YYYY-MM-DD` |
| `services` | `[]` | Service cần theo dõi, ví dụ `["MSSQLSERVER","SQLSERVERAGENT"]` |
| `topProcessCpuThreshold` / `topProcessMemThreshold` | `80` / `90` | Chỉ lấy top process khi vượt ngưỡng |
| `perfCounters` | `true` | Windows: đọc disk queue/latency, processor queue, pages/sec bằng `typeperf` |
| `localLog` | `true` | Ghi `logs/YYYY-MM-DD.json`, `file-size-*.json` |
| `outboxMax` | `168` | Số snapshot giữ lại khi mất kết nối (7 ngày) |

## Dữ liệu gửi lên

Tất cả trường cũ **giữ nguyên tên và định dạng** (frontend/mobile đang dùng `cpu.currentLoad`, `memory.usage/total`,
`disk[i]._blocks/_used/_available/_capacity/_mounted/_filesystem` từ `node-disk-info`). Chỉ **bổ sung** trường mới:

`/server-process/create` (mỗi giờ)

| Trường | Ý nghĩa | Vì sao cần |
|---|---|---|
| `cpu.peakLoad` | Đỉnh CPU (theo mẫu 1 phút) trong kỳ | Trung bình 1 giờ che mất các đợt nghẽn ngắn |
| `cpu.logicalCores` | Số luồng | Đánh giá tải tương đối |
| `memory.available`, `swapTotal`, `swapUsed` | RAM thực sự còn dùng được, pagefile | `used` gồm cả cache, dễ báo động giả |
| `hostname`, `uptime` | Tên máy, số giây từ lần khởi động | Phát hiện server tự khởi động lại |
| `network` | rx/tx bytes/s, lỗi, gói rớt trên card mặc định | Nghẽn mạng, lỗi card/cáp |
| `perf` (Windows) | `diskQueue`, `diskReadMs`, `diskWriteMs`, `diskBusy`, `cpuQueue`, `pagesSec`, `tcpEstablished` | Chỉ số then chốt cho SQL Server: độ trễ đĩa > 20ms, queue > 2/đĩa là có vấn đề |
| `perf` (Linux) | `loadAvg`, `diskReadPerSec`, `diskWritePerSec` | |
| `services` | Trạng thái các service cấu hình | Biết ngay khi SQL Server/Agent dừng |
| `topProcesses` | Top process theo CPU/RAM, **chỉ khi tải cao** | Truy nguyên nguyên nhân mà không tốn tài nguyên lúc bình thường |
| `agentVersion` | Phiên bản agent | Quản lý triển khai |

`/server/system` (khởi động + hằng ngày) bổ sung `hostname`, `cpu` (model, xung, số nhân), `bios`, `network` (danh sách card),
`agentVersion`, `lastSeen`; `mac` trước đây luôn `null` nay đã có giá trị.

## Tối ưu tài nguyên

- CPU đo bằng `os.cpus()` (đọc bộ đếm kernel, không spawn process); không gọi `si.currentLoad()`.
- uuid/IP/số core được cache 6 giờ: job hằng giờ không gọi lại WMI/PowerShell cho dữ liệu tĩnh.
- `diskLayout`, `memLayout`, `osInfo`, `bios` (nặng) chỉ chạy lúc khởi động và 1 lần/ngày.
- `si.processes()` (nặng nhất) chỉ chạy khi CPU/RAM vượt ngưỡng.
- Job không chạy chồng: lượt trước chưa xong thì bỏ qua lượt sau.
- CSV: trước đây mỗi file ~600 bảng bắn **~1.200 request đồng thời**; nay gửi theo lô 200 dòng (≈8 request/file)
  qua API batch mới, backend cũ tự động chuyển sang gửi từng dòng với tối đa 4 request song song.
- Chống nhập trùng CSV (`fs.watch` hay báo nhiều sự kiện cho 1 file), chờ file ghi xong mới đọc, tự gửi tiếp phần còn lại nếu mất kết nối.
- Electron: tắt GPU, cửa sổ chỉ tạo khi mở và huỷ khi đóng; agent chạy trong main process.
- Log agent tự xoá sau 14 ngày.

## Chuyển đổi từ bản cũ

1. Cập nhật backend (thêm trường tuỳ chọn + API batch, không đổi dữ liệu cũ).
2. Dừng 2 tiến trình PM2 cũ (`Server Monitor`, `Backup Info Server`).
3. Cài server-agent, đặt `apiUrl` và `trackingDir` = thư mục `logs` cũ của get-cpuInfo.
   Lần chạy đầu các file CSV đang có được đánh dấu "đã xử lý" để không nhập trùng.
