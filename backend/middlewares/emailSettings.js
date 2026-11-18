const { KEYS } = require('../services/alertEmail');
function sanitize(value) {
  if (!value || typeof value !== 'object' || value instanceof Date) return value;
  if (value._bsontype || Buffer.isBuffer(value)) return value;
  if (typeof value.toObject === 'function') value = value.toObject();
  if (Array.isArray(value)) return value.map(sanitize);
  if (String(value.settingKey).toLowerCase() === 'smtp_pass') return { ...value, settingValue: '', hasSecret: !!value.settingValue };
  return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, sanitize(item)]));
}
module.exports = (req, res, next) => {
  const json = res.json.bind(res);
  res.json = body => json(sanitize(body));
  if (['POST', 'PATCH', 'PUT', 'DELETE'].includes(req.method)) {
    const keys = [req.body?.settingKey, req.params?.settingKey, ...Object.keys(req.body || {}), ...(Array.isArray(req.body?.settings) ? req.body.settings.map(item => item?.settingKey) : [])];
    if (keys.some(key => key != null && typeof key !== 'string')) return res.status(400).json({ success: false, message: 'Invalid setting key' });
    const urlKey = decodeURIComponent(req.path.split('/').pop());
    if (keys.some(key => KEYS.includes(key?.toLowerCase())) || KEYS.includes(urlKey.toLowerCase())) return res.status(400).json({ success: false, message: 'Cấu hình email phải được cập nhật tại Email Notification.' });
    // Generic record-id updates cannot overwrite a protected email setting either.
    if (/\/(update|upload|delete)\//.test(req.path)) {
      const id = req.path.split('/').pop();
      if (/^[a-f\d]{24}$/i.test(id)) {
        const mongoose = require('mongoose');
        return mongoose.model('Setting').findById(id).select('settingKey').lean().then(record => {
          if (record && KEYS.includes(record.settingKey)) return res.status(400).json({ success: false, message: 'Sử dụng Email Notification để cập nhật cấu hình email.' });
          next();
        }).catch(next);
      }
    }
  }
  next();
};
module.exports.sanitize = sanitize;
