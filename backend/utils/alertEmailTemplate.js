const TYPES = {
  server: { label: 'Server', title: 'Giám sát máy chủ', advice: 'Kiểm tra kết nối, agent và chỉ số tài nguyên được ghi nhận. Đối chiếu nhật ký hệ thống trước khi khởi động lại dịch vụ.' },
  ups: { label: 'UPS', title: 'Giám sát bộ lưu điện', advice: 'Kiểm tra nguồn điện, pin và tải theo chỉ số cảnh báo. Tuân thủ quy trình vận hành thiết bị điện tại vị trí lắp đặt.' },
  hub: { label: 'Hub', title: 'Giám sát kết nối Hub', advice: 'Kiểm tra nguồn cấp, dây mạng và thiết bị uplink. Cảnh báo kết nối không khẳng định thiết bị hỏng phần cứng.' },
  switch: { label: 'Switch', title: 'Giám sát thiết bị chuyển mạch', advice: 'Kiểm tra kết nối quản trị, nguồn cấp và uplink liên quan; đối chiếu dữ liệu giám sát đang có trước khi thay đổi cấu hình.' },
  nvr: { label: 'NVR', title: 'Giám sát đầu ghi và camera', advice: 'Kiểm tra đầu ghi, camera hoặc kênh được nêu trong cảnh báo; đối chiếu nguồn cấp và đường truyền tại vị trí thiết bị.' },
};
const escape = value => String(value ?? '—').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
function render(payload, config = {}) {
  const type = TYPES[payload.deviceType] || TYPES.server;
  const recovery = payload.event === 'RECOVERED';
  const color = recovery ? '#15803d' : payload.severity === 'CRITICAL' ? '#b91c1c' : payload.severity === 'WARNING' ? '#b45309' : '#1d4ed8';
  const status = recovery ? 'ĐÃ PHỤC HỒI' : 'CẦN KIỂM TRA';
  const brand = config.alert_email_brand || 'Infrastructure Monitor';
  const date = value => value ? new Date(value).toLocaleString('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh', hour12: false }) : '—';
  const subject = `[${recovery ? 'RECOVERED' : payload.severity}] ${type.label} · ${payload.deviceName || payload.ip4} · ${payload.message}`.replace(/[\r\n]/g, ' ').slice(0, 250);
  const rows = [ ['Thiết bị', payload.deviceName || payload.ip4], ['Địa chỉ IP', payload.ip4], ['Mức độ', payload.severity],
    ['Nội dung', payload.message], ['Tài nguyên / kênh', payload.resourceId || '—'], ['Nguồn giám sát', payload.source || '—'],
    ['Phát hiện đầu tiên', date(payload.firstDetectedAt)], ['Ghi nhận gần nhất', date(payload.lastDetectedAt)],
    ...(recovery ? [['Phục hồi lúc', date(payload.recoveredAt)]] : []),
    ...(payload.value != null ? [['Giá trị ghi nhận', `${payload.value}${payload.unit ? ` ${payload.unit}` : ''}`]] : []),
  ];
  const base = config.alert_email_dashboard_url;
  const href = base ? `${base.replace(/\/$/, '')}${payload.incidentId ? `/alerts?incident=${encodeURIComponent(payload.incidentId)}` : `/nvr/monitor/${encodeURIComponent(payload.ip4)}`}` : null;
  const text = `${brand}\n${type.title} · ${status}\n\n${rows.map(([key, value]) => `${key}: ${value}`).join('\n')}\n\n${recovery ? 'Nguồn giám sát đã xác nhận phục hồi. Việc tiếp nhận và đóng xử lý được quản lý riêng.' : type.advice}${href ? `\n\nChi tiết: ${href}` : ''}\nThời gian hiển thị: UTC+7.`;
  const html = `<!doctype html><html lang="vi"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head><body style="margin:0;background:#eef2f6;font-family:Arial,Helvetica,sans-serif;color:#172b4d"><div style="display:none;max-height:0;overflow:hidden">${escape(subject)}</div><table role="presentation" width="100%" cellspacing="0" cellpadding="0"><tr><td align="center" style="padding:28px 12px"><table role="presentation" width="640" cellspacing="0" cellpadding="0" style="width:100%;max-width:640px;background:#fff;border:1px solid #dce3ed;border-radius:12px"><tr><td style="padding:24px 28px;background:#12243a;color:#fff;border-radius:12px 12px 0 0"><div style="font-size:12px;letter-spacing:2px;color:#a8c3e2">MONITORING · ${escape(type.label.toUpperCase())}</div><div style="font-size:21px;font-weight:bold;margin-top:10px">${escape(brand)}</div></td></tr><tr><td style="padding:24px 28px;border-top:5px solid ${color}"><div style="color:${color};font-size:12px;font-weight:bold;letter-spacing:1px">${status}</div><h1 style="font-size:23px;line-height:1.4;margin:12px 0 8px">${escape(type.title)}</h1><p style="font-size:15px;line-height:1.7;margin:0;color:#475569">${escape(payload.message)}</p></td></tr><tr><td style="padding:0 28px 24px"><table width="100%" cellspacing="0" cellpadding="0" style="border-collapse:collapse">${rows.map(([key, value]) => `<tr><td width="36%" style="padding:12px 10px 12px 0;border-bottom:1px solid #e8edf3;font-size:13px;color:#64748b;vertical-align:top">${escape(key)}</td><td style="padding:12px 0;border-bottom:1px solid #e8edf3;font-size:13px;line-height:1.6;overflow-wrap:anywhere">${escape(value)}</td></tr>`).join('')}</table><div style="padding:16px;margin-top:22px;background:${recovery ? '#f0fdf4' : '#f8fafc'};border-left:3px solid ${color};font-size:13px;line-height:1.8">${escape(recovery ? 'Nguồn giám sát đã xác nhận phục hồi. Tiếp nhận, phân công và đóng sự cố là các bước xử lý riêng.' : type.advice)}</div>${href ? `<table role="presentation" cellspacing="0" cellpadding="0" style="margin-top:24px"><tr><td bgcolor="#1768c4" style="border-radius:6px"><a href="${escape(href)}" style="display:inline-block;padding:13px 22px;color:#fff;text-decoration:none;font-size:14px;font-weight:bold">Xem chi tiết sự cố →</a></td></tr></table>` : ''}</td></tr><tr><td style="padding:20px 28px;background:#f8fafc;border-top:1px solid #e8edf3;color:#64748b;font-size:11px;line-height:1.8;border-radius:0 0 12px 12px">Email tự động từ ${escape(brand)}. Thời gian: UTC+7.<br>Trạng thái đọc email không thay đổi trạng thái sự cố. Vui lòng xử lý trong hệ thống giám sát.</td></tr></table></td></tr></table></body></html>`;
  return { subject, html, text };
}
module.exports = { TYPES, render };
