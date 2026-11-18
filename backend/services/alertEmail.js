const mongoose = require('mongoose');
const nodemailer = require('nodemailer');
const crypto = require('crypto');
const { TYPES, render } = require('../utils/alertEmailTemplate');
const KEYS = ['smtp_host', 'smtp_port', 'smtp_user', 'smtp_pass', 'recipient_emails', 'smtp_security',
  'alert_email_enabled', 'alert_email_types', 'alert_email_recovery', 'alert_email_severities', 'alert_email_brand', 'alert_email_dashboard_url'];
const DEFAULTS = { smtp_host: '', smtp_port: 587, smtp_user: '', smtp_pass: '', recipient_emails: '', smtp_security: 'auto',
  alert_email_enabled: false, alert_email_types: Object.fromEntries(Object.keys(TYPES).map(key => [key, true])), alert_email_recovery: true,
  alert_email_severities: ['CRITICAL', 'WARNING'], alert_email_brand: 'Infrastructure Monitor', alert_email_dashboard_url: '' };
let cache, cachedAt = 0, running = false, ready = false;
const owner = crypto.randomUUID();
async function configuration(fresh = false) {
  if (!fresh && cache && Date.now() - cachedAt < 5000) return cache;
  const rows = await mongoose.model('Setting').find({ settingKey: { $in: KEYS }, removed: false, enabled: true }).lean();
  const saved = Object.fromEntries(rows.map(row => [row.settingKey, row.settingValue]));
  const config = { ...DEFAULTS, ...saved, alert_email_types: { ...DEFAULTS.alert_email_types, ...saved.alert_email_types } };
  if (!saved.smtp_security) config.smtp_security = Number(config.smtp_port) === 465 ? 'tls' : 'auto';
  cache = config; cachedAt = Date.now(); return config;
}
const invalidate = () => { cache = null; };
function enabled(config, payload) {
  return config.alert_email_enabled === true && config.alert_email_types?.[payload.deviceType] === true
    && Array.isArray(config.alert_email_severities) && config.alert_email_severities.includes(payload.severity)
    && (payload.event !== 'RECOVERED' || config.alert_email_recovery === true);
}
async function queue(key, payload) {
  if (!ready) { await mongoose.model('AlertMail').createIndexes(); ready = true; }
  const config = await configuration();
  try { await mongoose.model('AlertMail').updateOne({ key }, { $setOnInsert: { key, payload, status: enabled(config, payload) ? 'PENDING' : 'SKIPPED', nextAttemptAt: new Date() } }, { upsert: true }); }
  catch (error) { if (error.code !== 11000) throw error; }
}
async function enqueueIncident(id, event) {
  const incident = await mongoose.model('MonitoringIncident').findById(id).lean();
  if (!incident || !TYPES[incident.deviceType]) return;
  await queue(`incident:${id}:${event}`, { incidentId: String(id), event, deviceType: incident.deviceType, deviceName: incident.deviceName, ip4: incident.ip4,
    severity: incident.severity, message: incident.message, resourceId: incident.resourceId, source: incident.source,
    firstDetectedAt: incident.firstDetectedAt, lastDetectedAt: incident.lastDetectedAt, recoveredAt: incident.recoveredAt,
    value: incident.diagnostics?.value, unit: incident.diagnostics?.unit });
}
async function enqueueNvr(channel) {
  if (!channel.eventId) throw new Error('NVR email requires a persisted event id');
  await queue(`nvr-channel:${channel.eventId}`, { event: channel.status ? 'RECOVERED' : 'ACTIVE', deviceType: 'nvr', deviceName: channel.nvrIp,
    ip4: channel.nvrIp, severity: 'WARNING', message: `Camera ${channel.channelName || channel.channelId}: ${channel.status ? 'đã kết nối lại' : 'mất kết nối'}`,
    resourceId: `${channel.channelId} · ${channel.channelIp || '—'}`, source: 'NVR channel API', firstDetectedAt: new Date(), lastDetectedAt: new Date(), recoveredAt: channel.status ? new Date() : null });
}
function transportFor(config) {
  if (!config.smtp_host || !config.smtp_user || !config.smtp_pass) throw Object.assign(new Error('Incomplete SMTP configuration'), { code: 'CONFIG_INCOMPLETE' });
  // Auto matches the legacy transport: upgrade only when STARTTLS is advertised.
  // Certificate validation remains enabled; failed advertised TLS is never ignored.
  return nodemailer.createTransport({ host: config.smtp_host, port: Number(config.smtp_port), secure: config.smtp_security === 'tls', requireTLS: config.smtp_security === 'starttls',
    auth: { user: config.smtp_user, pass: config.smtp_pass }, connectionTimeout: 10000, greetingTimeout: 10000, socketTimeout: 10000 });
}
async function sendTest(to, type, event) {
  const config = await configuration(true);
  const transport = transportFor(config);
  try {
    const now = new Date();
    const content = render({ deviceType: type, event, severity: 'INFO', deviceName: `${TYPES[type].label} · SMTP TEST`, ip4: '192.0.2.10',
      message: 'EMAIL KIỂM TRA SMTP — Dữ liệu minh họa, không phải sự cố thực tế.', source: 'Kiểm tra SMTP thủ công',
      firstDetectedAt: now, lastDetectedAt: now, recoveredAt: event === 'RECOVERED' ? now : null }, config);
    const result = await transport.sendMail({ from: { name: config.alert_email_brand, address: config.smtp_user }, to,
      ...content, subject: `[SMTP TEST] ${content.subject}` });
    if (result?.rejected?.length) throw Object.assign(new Error('Recipient rejected'), { code: 'EENVELOPE' });
    return { accepted: true };
  } finally { transport.close(); }
}
async function drain() {
  if (running || mongoose.connection.readyState !== 1) return;
  running = true;
  const Model = mongoose.model('AlertMail');
  try {
    if (!ready) { await Model.createIndexes(); ready = true; }
    const end = Date.now() + 45000;
    for (let count = 0; count < 10 && Date.now() < end; count++) {
      const now = new Date();
      const item = await Model.findOneAndUpdate({ $or: [
        { status: 'PENDING', nextAttemptAt: { $lte: now } }, { status: 'SENDING', lockedUntil: { $lt: now } },
      ] }, { $set: { status: 'SENDING', lockedBy: owner, lockedUntil: new Date(Date.now() + 120000) }, $inc: { attempts: 1 } }, { new: true, sort: { createdAt: 1 } });
      if (!item) break;
      const filter = { _id: item._id, status: 'SENDING', lockedBy: owner };
      const config = await configuration(true);
      if (!enabled(config, item.payload)) { await Model.updateOne(filter, { $set: { status: 'SKIPPED' }, $unset: { lockedBy: '', lockedUntil: '' } }); continue; }
      let transport;
      try {
        if (!config.smtp_host || !config.smtp_user || !config.smtp_pass || !config.recipient_emails) throw Object.assign(new Error('Incomplete SMTP configuration'), { code: 'CONFIG_INCOMPLETE' });
        transport = transportFor(config);
        const content = render(item.payload, config);
        const messageId = `${crypto.createHash('sha256').update(item.key).digest('hex')}@monitor.local`;
        await transport.sendMail({ from: { name: config.alert_email_brand, address: config.smtp_user }, to: config.recipient_emails, messageId, ...content });
        await Model.updateOne(filter, { $set: { status: 'SENT', sentAt: new Date(), errorCode: null }, $unset: { lockedBy: '', lockedUntil: '' } });
      } catch (error) {
        await Model.updateOne(filter, { $set: { status: item.attempts >= 5 ? 'FAILED' : 'PENDING', nextAttemptAt: new Date(Date.now() + Math.min(3600000, 60000 * 2 ** item.attempts)), errorCode: String(error.code || 'SMTP_ERROR').slice(0, 80) }, $unset: { lockedBy: '', lockedUntil: '' } });
      } finally { transport?.close(); }
    }
  } catch { console.error('Alert email delivery unavailable'); }
  finally { running = false; }
}
module.exports = { KEYS, DEFAULTS, configuration, invalidate, enabled, enqueueIncident, enqueueNvr, drain, sendTest };
