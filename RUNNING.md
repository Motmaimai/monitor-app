# Chạy ứng dụng

## Dev localhost

Cài dependencies bằng `npm install` trong cả `backend` và `frontend` khi chạy lần đầu.
Giữ cấu hình MongoDB và các thông tin riêng trong `backend/.env` hoặc biến môi trường.

Mở hai terminal tại thư mục gốc dự án:

```sh
cd backend
npm run dev
```

```sh
cd frontend
npm run dev
```

Truy cập http://localhost:3000. API và file sử dụng http://localhost:8001.

## Production trên 100.100.155.1

Trên server, cài dependencies trong cả hai thư mục rồi build frontend:

```sh
cd frontend
npm run build:prod
cd ../backend
npm run start:prod
```

Truy cập http://100.100.155.1:8888. Backend phục vụ API và frontend trong `frontend/dist`,
bao gồm các đường dẫn React khi tải lại trang. Cần giữ thư mục build cạnh backend
và cho phép truy cập cổng TCP 8888 trên server.

Nếu dùng PM2 thay cho `npm run start:prod`:

```sh
cd backend
pm2 start ecosystem.config.js
```

`npm run production` cũng chạy backend production. Script đặt `NODE_ENV`, `HOST`
và `PORT` trên cả Windows/Linux; có thể ghi đè `HOST` và `PORT` bằng biến môi trường.
Nếu đổi địa chỉ API production, cập nhật `frontend/.env.production` rồi build lại.

Để chạy frontend local nhưng kết nối API server: trong `frontend`, chạy `npm run dev:remote`.
