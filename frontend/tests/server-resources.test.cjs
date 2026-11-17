const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { transformSync } = require('esbuild');
const React = require('react');
const { renderToStaticMarkup } = require('react-dom/server');
function load(file, dependencies = {}) {
  const code = transformSync(fs.readFileSync(path.join(__dirname, '../src', file), 'utf8'), { format: 'cjs', loader: file.endsWith('jsx') ? 'jsx' : 'js', jsx: 'automatic' }).code;
  const context = vm.createContext({ module: { exports: {} }, Date, URLSearchParams, require: name => dependencies[name] || (['react', 'react/jsx-runtime', 'dayjs'].includes(name) ? require(name) : undefined) });
  vm.runInContext(code, context); return context.module.exports;
}
const data = load('modules/ServerModule/MonitorServerModule/resourceData.js');
const geometry = load('components/infra/trendData.js', { './detailData': { numeric: data.number } }).chartGeometry;
test('missing or invalid CPU/RAM values stay unknown, while measured zero remains zero', () => {
  for (const value of [null, undefined, '', ' ', true, Infinity, NaN]) assert.equal(data.number(value), null);
  assert.equal(data.summary({}).cpu, null); assert.equal(data.summary({ memory: { usage: 0, total: 0 } }).memory, null);
  assert.equal(data.summary({ cpu: { currentLoad: 0 }, memory: { usage: 0, total: 100 } }).memory, 0);
  assert.equal(data.percentage(999), null); assert.equal(data.percentText(null), '—');
});
test('volume identity comes from mount, supports Linux paths and normalizes Windows letters', () => {
  const disks = data.volumes({ disk: [null, { _mounted: 'c:\\', _blocks: '100', _used: '25' }, { _mounted: '/data', _blocks: 200, _used: 100 }, { _mounted: 'D:', _blocks: 0 }] });
  assert.equal(disks.length, 2); assert.equal(disks[0].key, 'C:'); assert.equal(disks[0].free, null);
  assert.equal(disks[1].key, '/data'); assert.equal(disks[1].percent, 50);
});
test('disk series matches names across reordered arrays and breaks across missing samples', () => {
  const rows = [
    { time: 3600000, disks: [{ mount: 'D:', used: 80, total: 100 }, { mount: 'C:', used: 10, total: 100 }] },
    { time: 7200000, disks: [{ mount: 'D:', used: 90, total: 100 }] },
    { time: 10800000, disks: [{ mount: 'C:', used: 20, total: 100 }] },
  ];
  const points = data.chartSeries(rows, 'disk', 'C:');
  assert.equal(points.length, 2); assert.equal(points[0].value, 10); assert.equal(points[1].value, 20); assert.equal(points[1].breakBefore, true);
  assert.equal((geometry(points, 600, [0, 100]).path.match(/M/g) || []).length, 2);
});
test('CPU/RAM series sort by actual timestamps and preserve fractional readings', () => {
  const points = data.chartSeries([{ time: 2000, cpuAvg: 10.15 }, { time: 1000, cpuAvg: 0 }, { time: 3000, cpuAvg: null }], 'cpu');
  assert.equal(points[0].time, 1000); assert.equal(points[0].value, 0); assert.equal(points[1].value, 10.15);
});
test('daily history joins adjacent days but retains deliberate metric gaps', () => {
  const points = [{ time: 86400000, value: 50 }, { time: 2 * 86400000, value: 50 }];
  assert.ok(geometry(points, 600, [0, 100], 3 * 86400000).path.includes('L'));
  assert.equal(data.mounts([{ disks: [{ mount: '/var' }, null] }], { disk: [{ _mounted: 'C:', _used: 1, _blocks: 100 }] }).join(','), '/var,C:');
});
function pageFixture(error = false) {
  const captured = { queries: [], tables: [], charts: [], buttons: [] };
  const stub = ({ children }) => React.createElement('div', null, children);
  const rows = [{ _id: 'one', created: '2026-11-17T10:00:00Z', ip4: '100.100.154.2', cpu: { currentLoad: 10.15 }, memory: { usage: 50, total: 100 }, disk: [{ _mounted: '/data', _blocks: 100, _used: 20 }] }];
  const Page = load('modules/ServerModule/MonitorServerModule/ProcessTable.jsx', {
    antd: { Alert: props => React.createElement('div', null, props.message), Button: props => { captured.buttons.push(props); return React.createElement('button', null, props.children); }, Card: stub, DatePicker: { RangePicker: stub }, Descriptions: stub, Empty: stub, Select: stub, Space: stub, Table: props => { captured.tables.push(props); return React.createElement('div'); }, Tag: stub, Typography: { Text: stub, Paragraph: stub }, message: { error() {} }, theme: { useToken: () => ({ token: {} }) } },
    '@ant-design/icons': { FileExcelOutlined: stub, ReloadOutlined: stub },
    'antd-table-saveas-excel': { Excel: class {} }, '@/locale/useLanguage': () => key => key,
    '@/context/monitor': { useMonitorContext: () => ({ state: { isAuto: true } }) },
    '@/components/infra/useInfraResource': query => { captured.queries.push(query); return { data: query.includes('/report?') ? [{ time: rows[0].created, cpuAvg: 10.15, memAvg: 50, disks: [{ mount: '/data', total: 100, used: 20 }] }] : rows, loading: false, error, pagination: { count: 100 }, refresh() {} }; },
    '@/components/infra/TelemetryChart': props => { captured.charts.push(props); return React.createElement('div'); },
    '@/utils/helpers': { formatDatetime: value => value, formatSizeUnits: value => String(value) },
    '@/utils/serverHealth': { formatUptime: value => String(value), formatRate: value => String(value) },
    './ServerResourceSummary': stub, './resourceData': data, './resources.css': {},
  }).default;
  return { Page, captured, rows };
}
test('monitoring page keeps chart queries independent of paginated history and caps the table viewport', () => {
  const { Page, captured, rows } = pageFixture();
  renderToStaticMarkup(React.createElement(Page, { selectedItem: { ip4: '100.100.154.2' }, latest: rows[0] }));
  assert.ok(captured.queries.find(query => query.includes('/resource-history?')).includes('page=1&items=20'));
  assert.ok(!captured.queries.find(query => query.includes('/report?')).includes('page='));
  const table = captured.tables.find(item => item.pagination); assert.equal(table.rowKey, '_id'); assert.equal(table.scroll.y, 420);
  assert.equal(captured.charts.length, 3); assert.equal(captured.charts[2].points[0].value, 20);
});
test('resource request failure exposes a retry message rather than reporting a healthy server', () => {
  const { Page, rows } = pageFixture(true);
  const html = renderToStaticMarkup(React.createElement(Page, { selectedItem: { ip4: '100.100.154.2' }, latest: rows[0] }));
  assert.ok(html.includes('sr_load_error'));
});
