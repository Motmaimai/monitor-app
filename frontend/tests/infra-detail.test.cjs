const assert = require('node:assert/strict');
const { test } = require('node:test');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { transformSync } = require('esbuild');

function load(file, dependencies = {}) {
  const code = transformSync(fs.readFileSync(path.join(__dirname, '../src/components/infra', file), 'utf8'), { format: 'cjs' }).code;
  const context = vm.createContext({ module: { exports: {} }, TextDecoder, Uint8Array, Date,
    require: (name) => { if (name in dependencies) return dependencies[name]; throw new Error(name); } });
  vm.runInContext(code, context);
  return context.module.exports;
}
const data = load('detailData.js');
const trend = load('trendData.js', { './detailData': data });

test('missing telemetry stays unknown; zero values are preserved', () => {
  for (const value of [null, undefined, '', true, 'unknown', Infinity]) assert.equal(data.numeric(value), null);
  assert.equal(data.numeric(0), 0);
  assert.equal(data.metricText(null, '%'), '—');
  assert.equal(data.numeric(1000, 10), 100);
  assert.equal(data.numeric(310, 10), 31);
  assert.equal(data.numeric(378900, 6000), 63.15);
});
test('interface mapping preserves ifIndex, actual names and non-physical interfaces', () => {
  const rows = data.interfaceRows([{ 1: 101, 2: { data: Array.from(Buffer.from('GigabitEthernet1/0/1')) }, 3: 6, 5: 1000000000, 6: { data: [0, 41, 194, 126, 219, 1] }, 7: 1, 8: 2 }, { 1: 1, 2: { data: [78, 117, 108, 108, 48] }, 3: 24, 7: 1, 8: 1 }]);
  assert.equal(rows[0].name, 'Null0');
  assert.equal(rows[0].physical, false);
  assert.equal(rows[1].index, 101);
  assert.equal(rows[1].physical, true);
  assert.equal(rows[1].admin, 1);
  assert.equal(rows[1].oper, 2);
  assert.equal(rows[1].mac, '00:29:C2:7E:DB:01');
  assert.equal(data.networkSpeed(rows[1].speed), '1 Gbps');
});
test('SNMP missing buffers and speeds never throw', () => {
  assert.equal(data.macText(null), '—');
  assert.equal(data.networkSpeed(null), '—');
  assert.equal(data.snmpText({ data: [83, 87, 0] }), 'SW');
  assert.equal(data.interfaceRows(null).length, 0);
});
test('UPS trends use chronological timestamps and correct source units', () => {
  const points = trend.trendPoints([
    { created: '2026-11-17T02:00:00Z', battery: { temperature: 315 } },
    { created: 'invalid', battery: { temperature: 100 } },
    { created: '2026-11-17T01:00:00Z', battery: { temperature: 0 } },
    { created: '2026-11-17T03:00:00Z', battery: { temperature: null } },
  ], 'battery.temperature', 10);
  assert.equal(points.length, 2);
  assert.equal(points[0].value, 0);
  assert.equal(points[1].value, 31.5);
  assert.ok(points[0].time < points[1].time);
});
test('chart uses elapsed time and leaves gaps instead of inventing continuity', () => {
  const points = [0, 1, 2, 20].map((hour) => ({ time: hour * 3600000, value: 30 + hour }));
  const geometry = trend.chartGeometry(points, 900);
  assert.ok(geometry.x(points[1].time) - geometry.x(points[0].time) < geometry.x(points[3].time) - geometry.x(points[2].time));
  assert.equal((geometry.path.match(/M/g) || []).length, 2);
  assert.ok(!geometry.path.includes('NaN'));
});
test('chart handles a single sample, empty windows and negative readings', () => {
  assert.equal(trend.chartGeometry([], 900), null);
  const single = trend.chartGeometry([{ time: 100, value: 0 }], 900, [0, 100]);
  assert.ok(Number.isFinite(single.x(100)));
  assert.ok(Number.isFinite(single.y(0)));
  assert.ok(trend.chartGeometry([{ time: 100, value: -5 }], 900).min < -5);
});
test('all detail labels have both English and Vietnamese translations', () => {
  const loadLocale = (name) => {
    const code = transformSync(fs.readFileSync(path.join(__dirname, '../src/locale/translation', `${name}.js`), 'utf8'), { format: 'cjs' }).code;
    const context = vm.createContext({ module: { exports: {} } }); vm.runInContext(code, context); return context.module.exports.default;
  };
  const en = loadLocale('en_us'), vi = loadLocale('vi_vn');
  const files = ['DetailPrimitives.jsx', 'SwitchPortsPanel.jsx', 'SnmpPanel.jsx', 'TelemetryChart.jsx'];
  for (const file of files) for (const [, key] of fs.readFileSync(path.join(__dirname, '../src/components/infra', file), 'utf8').matchAll(/['"](detail_[a-z_]+)['"]/g)) {
    assert.ok(en[key], `English: ${key}`); assert.ok(vi[key], `Vietnamese: ${key}`);
    assert.ok(!vi[key].includes('?'), `Vietnamese encoding: ${key}`);
  }
});
