const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { TYPES, render } = require('../utils/alertEmailTemplate');
function load(file, deps) {
  const module = { exports: {} };
  new Function('module', 'exports', 'require', fs.readFileSync(path.join(__dirname, '..', file), 'utf8'))(module, module.exports, key => key in deps ? deps[key] : require(key));
  return module.exports;
}
const payload = { deviceType: 'server', event: 'ACTIVE', severity: 'CRITICAL', deviceName: '<img src=x onerror=alert(1)>', ip4: '192.0.2.1', message: 'Lost\r\nconnection', firstDetectedAt: new Date(), lastDetectedAt: new Date() };
test('all five templates escape device data and include text, recovery and safe subject', () => {
  assert.equal(Object.keys(TYPES).length, 5);
  for (const deviceType of Object.keys(TYPES)) {
    const mail = render({ ...payload, deviceType });
    assert.ok(mail.html.includes('&lt;img'));
    assert.ok(!mail.html.includes('<img src=x'));
    assert.ok(!/[\r\n]/.test(mail.subject));
    assert.ok(mail.text.includes('192.0.2.1'));
    assert.ok(render({ ...payload, deviceType, event: 'RECOVERED' }).subject.includes('RECOVERED'));
  }
});
function fixture(config = {}, fail = false) {
  const rows = [], sent = [], updates = [];
  const model = { createIndexes: async () => {}, updateOne: async (query, update) => {
    updates.push(update);
    if (update.$setOnInsert) { if (!rows.some(r => r.key === query.key)) rows.push({ _id: 'mail', attempts: 0, ...update.$setOnInsert }); }
    else { const row = rows.find(r => r._id === query._id); Object.assign(row, update.$set); }
  }, findOneAndUpdate: async () => {
    const row = rows.find(r => r.status === 'PENDING' && r.nextAttemptAt <= new Date());
    if (!row) return null;
    row.status = 'SENDING'; row.attempts++; return { ...row };
  } };
  const defaults = { smtp_host: 'mail.example.com', smtp_port: 587, smtp_user: 'sender@example.com', smtp_pass: 'secret', recipient_emails: 'team@example.com', alert_email_enabled: true, alert_email_types: Object.fromEntries(Object.keys(TYPES).map(k => [k, true])), alert_email_recovery: true, alert_email_severities: ['CRITICAL', 'WARNING'], ...config };
  const service = load('services/alertEmail.js', { mongoose: { connection: { readyState: 1 }, model: name => name === 'AlertMail' ? model : name === 'Setting' ? { find: () => ({ lean: async () => Object.entries(defaults).map(([settingKey, settingValue]) => ({ settingKey, settingValue })) }) } : { findById: () => ({ lean: async () => payload }) } }, nodemailer: { createTransport: () => ({ sendMail: async mail => { if (fail) throw Object.assign(new Error('secret SMTP response'), { code: 'EAUTH' }); sent.push(mail); }, close() {} }) } });
  return { service, rows, sent, updates, config: defaults };
}
test('default disabled and independent category/severity/recovery switches', () => {
  const { service } = fixture();
  assert.equal(service.enabled(service.DEFAULTS, payload), false);
  const config = { ...service.DEFAULTS, alert_email_enabled: true };
  assert.equal(service.enabled(config, payload), true);
  assert.equal(service.enabled({ ...config, alert_email_types: { server: false } }, payload), false);
  assert.equal(service.enabled({ ...config, alert_email_severities: ['WARNING'] }, payload), false);
  assert.equal(service.enabled({ ...config, alert_email_recovery: false }, { ...payload, event: 'RECOVERED' }), false);
});
test('deduplicates event and sends HTML plus text through mocked SMTP', async () => {
  const { service, rows, sent } = fixture();
  await service.enqueueIncident('incident', 'ACTIVE'); await service.enqueueIncident('incident', 'ACTIVE');
  assert.equal(rows.length, 1); await service.drain(); assert.equal(sent.length, 1); assert.equal(rows[0].status, 'SENT');
  assert.ok(sent[0].html); assert.ok(sent[0].text); assert.ok(sent[0].messageId);
});
test('disabled email never calls transport and old skipped events stay skipped', async () => {
  const { service, rows, sent } = fixture({ alert_email_enabled: false });
  await service.enqueueIncident('incident', 'ACTIVE'); await service.drain();
  assert.equal(rows[0].status, 'SKIPPED'); assert.equal(sent.length, 0);
});
test('delivery errors retry and only store error code, no SMTP secrets', async () => {
  const { service, rows } = fixture({}, true);
  await service.enqueueIncident('incident', 'ACTIVE'); await service.drain();
  assert.equal(rows[0].status, 'PENDING'); assert.equal(rows[0].errorCode, 'EAUTH'); assert.ok(rows[0].nextAttemptAt > new Date());
  assert.ok(!JSON.stringify(rows).includes('secret SMTP response'));
});
test('turning email off also cancels already queued deliveries', async () => {
  const { service, rows, sent, config } = fixture();
  await service.enqueueIncident('incident', 'ACTIVE');
  config.alert_email_enabled = false;
  await service.drain();
  assert.equal(rows[0].status, 'SKIPPED'); assert.equal(sent.length, 0);
});
test('NVR channel activation and recovery use persisted log identities and NVR template', async () => {
  const { service, rows, sent } = fixture();
  await service.enqueueNvr({ eventId: 'log1', status: false, nvrIp: '192.0.2.2', channelId: '1' });
  await service.enqueueNvr({ eventId: 'log2', status: true, nvrIp: '192.0.2.2', channelId: '1' });
  await service.drain();
  assert.equal(rows.length, 2); assert.equal(sent.length, 2);
  assert.ok(sent[0].subject.includes('NVR')); assert.ok(sent[1].subject.includes('RECOVERED'));
});
test('generic setting responses redact passwords and protected writes reject case/object bypasses', () => {
  const guard = load('middlewares/emailSettings.js', { '../services/alertEmail': { KEYS: ['smtp_pass'] } });
  assert.equal(guard.sanitize({ result: [{ settingKey: 'smtp_pass', settingValue: 'secret' }] }).result[0].settingValue, '');
  for (const body of [{ settingKey: 'SMTP_PASS' }, { settings: [{ settingKey: { $ne: '' } }] }, { smtp_pass: 'secret' }]) {
    let code, next = false;
    const res = { status(value) { code = value; return this; }, json() {} };
    guard({ method: 'PATCH', path: '/updateManySetting', body }, res, () => { next = true; });
    assert.equal(code, 400); assert.equal(next, false);
  }
});
test('settings read redacts saved password and blank password preserves stored value', async () => {
  let writes;
  const config = { ...fixture().service.DEFAULTS, smtp_pass: 'saved-secret' };
  const controller = load('controllers/coreControllers/alertEmailController.js', { '../../utils/alertEmailTemplate': { TYPES, render }, mongoose: { model: () => ({ bulkWrite: async value => { writes = value; } }) }, '../../services/alertEmail': { configuration: async () => config, invalidate() {} } });
  const res = { json(body) { this.body = body; return this; }, status(code) { this.code = code; return this; } };
  await controller.read({}, res); assert.equal(res.body.result.smtp_pass, ''); assert.equal(res.body.result.hasPassword, true);
  await controller.save({ body: { ...config, smtp_pass: '' } }, res);
  assert.equal(res.body.success, true); assert.ok(!writes.some(w => w.updateOne.filter.settingKey === 'smtp_pass'));
  await controller.save({ body: { ...config, recipient_emails: 'invalid-address' } }, res); assert.equal(res.code, 400);
});

test('manual SMTP test bypasses alert switches, uses one explicit recipient and never creates incidents/outbox', async () => {
  const { service, sent, rows } = fixture({ alert_email_enabled: false, recipient_emails: 'other@example.com' });
  await service.sendTest('tester@example.com', 'ups', 'RECOVERED');
  assert.equal(sent.length, 1); assert.equal(rows.length, 0);
  assert.equal(sent[0].to, 'tester@example.com'); assert.ok(sent[0].subject.startsWith('[SMTP TEST]'));
  assert.ok(sent[0].subject.includes('UPS')); assert.ok(sent[0].text.includes('SMTP'));
});
test('manual SMTP test reports missing configuration without sending', async () => {
  const { service, sent } = fixture({ smtp_pass: '' });
  await assert.rejects(service.sendTest('tester@example.com', 'server', 'ACTIVE'), { code: 'CONFIG_INCOMPLETE' });
  assert.equal(sent.length, 0);
});
function testController(sendTest) {
  return load('controllers/coreControllers/alertEmailController.js', { mongoose: {}, '../../utils/alertEmailTemplate': { TYPES, render }, '../../services/alertEmail': { sendTest } });
}
const response = () => ({ code: 200, status(code) { this.code = code; return this; }, json(body) { this.body = body; return this; } });
test('test endpoint validates recipient and template before SMTP and throttles subsequent attempts', async () => {
  const calls = [];
  const controller = testController(async (...args) => calls.push(args));
  for (const body of [{ to: 'bad', type: 'server' }, { to: 'a@example.com,b@example.com', type: 'server' }, { to: 'a@example.com', type: 'bad' }, { to: 'a@example.com', type: 'server', smtp_pass: 'injected' }]) {
    const res = response(); await controller.sendTest({ body }, res); assert.equal(res.code, 400);
  }
  assert.equal(calls.length, 0);
  const req = { body: { to: 'a@example.com', type: 'nvr', event: 'RECOVERED' } };
  const res = response(); await controller.sendTest(req, res); assert.equal(res.code, 200); assert.equal(calls.length, 1);
  assert.deepEqual(calls[0], ['a@example.com', 'nvr', 'RECOVERED']);
  const again = response(); await controller.sendTest(req, again); assert.equal(again.code, 429); assert.equal(calls.length, 1);
});
test('SMTP endpoint returns safe actionable errors without raw response/credentials', async () => {
  for (const code of ['EAUTH', 'ETIMEDOUT', 'ESOCKET', 'EENVELOPE', 'unknown-secret']) {
    const controller = testController(async () => { throw Object.assign(new Error('password-secret'), { code }); });
    const res = response(); await controller.sendTest({ body: { to: 'a@example.com', type: 'server' } }, res);
    assert.equal(res.code, 502); assert.equal(res.body.success, false);
    assert.ok(!JSON.stringify(res.body).includes('secret'));
  }
});

test('SMTP security modes preserve legacy auto negotiation and explicit TLS requirements for tests and alerts', async () => {
  for (const [security, port, secure, requireTLS] of [
    ['auto', 587, false, false], ['starttls', 587, false, true], ['tls', 465, true, false],
    [undefined, 587, false, false], [undefined, 465, true, false],
  ]) {
    const settings = { smtp_host: 'mail.example.com', smtp_user: 'sender@example.com', smtp_pass: 'secret', smtp_port: port };
    if (security) settings.smtp_security = security;
    let options;
    const service = load('services/alertEmail.js', {
      mongoose: { model: () => ({ find: () => ({ lean: async () => Object.entries(settings).map(([settingKey, settingValue]) => ({ settingKey, settingValue })) }) }) },
      nodemailer: { createTransport: config => { options = config; return { sendMail: async () => ({ accepted: ['tester@example.com'] }), close() {} }; } },
    });
    await service.sendTest('tester@example.com', 'server', 'ACTIVE');
    assert.equal(options.port, port); assert.equal(options.secure, secure); assert.equal(options.requireTLS, requireTLS);
    assert.equal(options.ignoreTLS, undefined); assert.equal(options.opportunisticTLS, undefined);
    assert.equal(options.tls?.rejectUnauthorized, undefined);
  }
});
