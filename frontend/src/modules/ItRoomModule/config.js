// Cấu hình trang Phòng IT (giữ nguyên giá trị đang dùng ở DashboardMap cũ).
export const IT_ROOM_MAP_KEY = 'it_room_canvas';

// Nhiệt độ đọc từ cảm biến của UPS (APC upsAdvBatteryTemperature) qua SNMP.
// id: _id của UPS; offset: hiệu chỉnh (°C); x, y: vị trí hiển thị trên bản vẽ (toạ độ ảnh).
export const TEMPERATURE_OID = '1.3.6.1.4.1.318.1.1.1.2.3.2.0';
export const TEMPERATURE_SENSORS = [
  { id: '6600e126cc32a2f216f43d81', label: 'UPS 155.99', x: 30, y: 800, offset: -2 },
  { id: '6600e0b6cc32a2f216f43b5c', label: 'UPS 190.190', x: 1440, y: 20, offset: -2 },
];

// Ngưỡng nhiệt độ phòng máy (khuyến nghị ASHRAE: 18–27 °C)
export const TEMP_WARN = 27;
export const TEMP_ERROR = 32;
