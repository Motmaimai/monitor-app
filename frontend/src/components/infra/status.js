// Nguồn duy nhất cho trạng thái thiết bị và loại thiết bị trên toàn giao diện.
// Trạng thái suy ra từ kết quả ping đã lưu (giống quy ước chú thích ở header: >= 300ms là cảnh báo).
export const WARNING_MS = 300;

export const STATUS_ORDER = ['offline', 'warning', 'unknown', 'online'];

// token: tên token màu của Ant Design để tự đúng màu theo theme sáng/tối.
export const STATUS = {
  online: { key: 'online', label: 'status_online', token: 'colorSuccess', shape: 'circle' },
  warning: { key: 'warning', label: 'status_warning', token: 'colorWarning', shape: 'triangle' },
  offline: { key: 'offline', label: 'status_offline', token: 'colorError', shape: 'square' },
  unknown: { key: 'unknown', label: 'status_unknown', token: 'colorTextQuaternary', shape: 'ring' },
};

/** ping lưu trong document thiết bị: { alive, time, checkedAt, lastAliveAt } */
export function statusFromPing(ping) {
  if (!ping || typeof ping.alive !== 'boolean') return 'unknown';
  if (!ping.alive) return 'offline';
  return Number(ping.time) >= WARNING_MS ? 'warning' : 'online';
}

/** kết quả của các API pingAll: { status, time } */
export function statusFromPingResult(r) {
  if (!r || typeof r.status !== 'boolean') return 'unknown';
  if (!r.status) return 'offline';
  return Number(r.time) >= WARNING_MS ? 'warning' : 'online';
}

export const DEVICE_TYPES = {
  server: { key: 'server', label: 'device_type_server', path: '/server' },
  ups: { key: 'ups', label: 'device_type_ups', path: '/ups' },
  switch: { key: 'switch', label: 'device_type_switch', path: '/switch' },
  nvr: { key: 'nvr', label: 'device_type_nvr', path: '/nvr' },
  hub: { key: 'hub', label: 'device_type_hub', path: '/hub' },
  device: { key: 'device', label: 'device_type_device', path: null },
};

export const TYPE_ORDER = ['server', 'ups', 'switch', 'nvr', 'hub'];

export const detailPath = (type, ip4) =>
  DEVICE_TYPES[type]?.path && ip4 ? `${DEVICE_TYPES[type].path}/monitor/${ip4}` : null;

/** "5 phút trước" kiểu ngắn gọn cho cột Last seen */
export function timeAgo(date, now = Date.now()) {
  if (!date) return null;
  const s = Math.max(0, Math.round((now - new Date(date).getTime()) / 1000));
  if (s < 60) return `${s}s`;
  const m = Math.round(s / 60);
  if (m < 60) return `${m}m`;
  const h = Math.round(m / 60);
  if (h < 48) return `${h}h`;
  return `${Math.round(h / 24)}d`;
}
