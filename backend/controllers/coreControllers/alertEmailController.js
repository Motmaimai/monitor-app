const mongoose = require('mongoose');
const Joi = require('joi');
const email = require('../../services/alertEmail');
const { TYPES, render } = require('../../utils/alertEmailTemplate');
const schema = Joi.object({
  smtp_host: Joi.string().hostname().allow('').max(253).required(), smtp_port: Joi.number().integer().min(1).max(65535).required(),
  smtp_user: Joi.string().email({ tlds: { allow: false } }).allow('').max(254).required(), smtp_pass: Joi.string().allow('').max(1000).default(''),
  smtp_security: Joi.string().valid('auto', 'starttls', 'tls').required(), recipient_emails: Joi.string().allow('').max(20000).required(),
  alert_email_enabled: Joi.boolean().required(), alert_email_recovery: Joi.boolean().required(),
  alert_email_types: Joi.object(Object.fromEntries(Object.keys(TYPES).map(type => [type, Joi.boolean().required()]))).required(),
  alert_email_severities: Joi.array().items(Joi.string().valid('CRITICAL', 'WARNING', 'INFO')).unique().min(1).required(),
  alert_email_brand: Joi.string().trim().max(80).pattern(/^[^\r\n]+$/).required(),
  alert_email_dashboard_url: Joi.string().uri({ scheme: ['http', 'https'] }).allow('').max(1000).required(),
});
exports.read = async (req, res) => {
  const config = await email.configuration(true);
  return res.json({ success: true, result: { ...config, smtp_pass: '', hasPassword: !!config.smtp_pass, types: Object.entries(TYPES).map(([key, type]) => ({ key, label: type.label, title: type.title })) } });
};
exports.save = async (req, res) => {
  const { value, error } = schema.validate(req.body);
  if (error) return res.status(400).json({ success: false, message: error.details[0].message });
  const recipients = [...new Set(value.recipient_emails.split(/[,;\n]+/).map(item => item.trim()).filter(Boolean))];
  if (recipients.length > 100 || recipients.some(address => Joi.string().email({ tlds: { allow: false } }).validate(address).error)) return res.status(400).json({ success: false, message: 'Danh sách email người nhận không hợp lệ (tối đa 100).' });
  value.recipient_emails = recipients.join(', ');
  const stored = await email.configuration(true);
  if (value.alert_email_dashboard_url) {
    const url = new URL(value.alert_email_dashboard_url);
    if (url.username || url.password || url.search || url.hash) return res.status(400).json({ success: false, message: 'Dashboard URL không được chứa tài khoản, query hoặc hash.' });
  }
  if (value.alert_email_enabled && (!value.smtp_host || !value.smtp_user || !(value.smtp_pass || stored.smtp_pass) || !recipients.length)) return res.status(400).json({ success: false, message: 'Cần cấu hình SMTP, mật khẩu và người nhận trước khi bật gửi email.' });
  const updates = Object.entries(value).filter(([key, item]) => key !== 'smtp_pass' || item !== '').map(([settingKey, settingValue]) => ({ updateOne: {
    filter: { settingKey }, update: { $set: { settingKey, settingValue, settingCategory: 'email_settings', enabled: true, removed: false } }, upsert: true,
  } }));
  await mongoose.model('Setting').bulkWrite(updates);
  email.invalidate();
  return res.json({ success: true, result: { saved: true }, message: 'Đã lưu cấu hình email cảnh báo.' });
};
exports.preview = async (req, res) => {
  const { value, error } = Joi.object({ type: Joi.string().valid(...Object.keys(TYPES)).required(), event: Joi.string().valid('ACTIVE', 'RECOVERED').default('ACTIVE') }).validate(req.query);
  if (error) return res.status(400).json({ success: false, message: 'Invalid template' });
  const config = await email.configuration(true);
  return res.json({ success: true, result: render({ deviceType: value.type, deviceName: `${TYPES[value.type].label} · Minh họa`, ip4: '192.0.2.10', event: value.event,
    severity: 'CRITICAL', message: value.type === 'nvr' ? 'Camera kênh 01 mất kết nối' : 'Thiết bị không phản hồi kiểm tra kết nối', source: value.type === 'nvr' ? 'NVR channel API' : 'Ping',
    resourceId: value.type === 'nvr' ? 'Kênh 01' : '', firstDetectedAt: new Date(Date.now() - 600000), lastDetectedAt: new Date(), recoveredAt: value.event === 'RECOVERED' ? new Date() : null }, config) });
};
exports.deliveries = async (req, res) => res.json({ success: true, result: await mongoose.model('AlertMail').find({}).sort({ createdAt: -1 }).limit(20).select('status attempts errorCode sentAt createdAt payload.deviceType payload.event payload.ip4').lean() });
let testing = false, nextTestAt = 0;
exports.sendTest = async (req, res) => {
  const { value, error } = Joi.object({
    to: Joi.string().trim().email({ tlds: { allow: false } }).max(254).required(),
    type: Joi.string().valid(...Object.keys(TYPES)).required(),
    event: Joi.string().valid('ACTIVE', 'RECOVERED').default('ACTIVE'),
  }).validate(req.body);
  if (error) return res.status(400).json({ success: false, message: 'Nhập một email người nhận hợp lệ và chọn mẫu email.' });
  if (testing || Date.now() < nextTestAt) return res.status(429).json({ success: false, message: 'Vui lòng chờ 30 giây giữa các lần gửi thử.' });
  testing = true; nextTestAt = Date.now() + 30000;
  try {
    await email.sendTest(value.to, value.type, value.event);
    return res.json({ success: true, message: 'Máy chủ SMTP đã chấp nhận email mẫu. Hãy kiểm tra hộp thư và thư rác của người nhận.' });
  } catch (error) {
    const messages = {
      CONFIG_INCOMPLETE: 'Chưa lưu đủ SMTP Host, email người gửi và mật khẩu.',
      EAUTH: 'Xác thực SMTP thất bại. Kiểm tra tài khoản và mật khẩu.',
      ECONNECTION: 'Không kết nối được SMTP. Kiểm tra host, cổng và firewall.',
      ECONNREFUSED: 'Máy chủ từ chối kết nối. Kiểm tra host và cổng SMTP.',
      ENOTFOUND: 'Không phân giải được tên máy chủ SMTP.',
      EDNS: 'Không phân giải được tên máy chủ SMTP.',
      ETIMEDOUT: 'Kết nối SMTP hết thời gian chờ.',
      ESOCKET: 'Lỗi kết nối hoặc TLS. Kiểm tra cổng, chế độ bảo mật và chứng chỉ SMTP.',
      ETLS: 'Không thiết lập được kết nối TLS với SMTP.',
      EENVELOPE: 'SMTP từ chối địa chỉ người gửi hoặc người nhận.',
      EMESSAGE: 'SMTP từ chối nội dung email mẫu.',
    };
    const code = Object.hasOwn(messages, error.code) ? error.code : 'SMTP_ERROR';
    return res.status(502).json({ success: false, code, message: messages[code] || 'Gửi email mẫu thất bại. Kiểm tra cấu hình SMTP và chính sách máy chủ mail.' });
  } finally { testing = false; }
};
