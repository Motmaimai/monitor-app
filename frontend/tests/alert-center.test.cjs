const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const React = require('react');
const { renderToStaticMarkup } = require('react-dom/server');
const { transformSync } = require('esbuild');
function load(file, deps) {
  const code = transformSync(fs.readFileSync(path.join(__dirname, '../src', file), 'utf8'), { loader: 'jsx', format: 'cjs', jsx: 'automatic' }).code;
  const context = vm.createContext({ module: { exports: {} }, Date, URLSearchParams, require: name => {
    if (name in deps) return deps[name];
    if (['react', 'react/jsx-runtime'].includes(name)) return require(name);
    throw new Error(name);
  } });
  vm.runInContext(code, context); return context.module.exports;
}
const api = load('modules/AlertCenter/api.js', { axios: {}, '@/config/serverApiConfig': { API_BASE_URL: '/api/' } });
function fixture({ data = [], error = false, role = 'admin', incident = null } = {}) {
  const captured = { buttons: [], mutations: [] };
  const stub = ({ children }) => React.createElement('div', null, children);
  const Button = props => { captured.buttons.push(props); return React.createElement('button', null, props.children); };
  const Input = stub; Input.Search = stub; Input.TextArea = stub;
  const DatePicker = { RangePicker: stub };
  const Typography = { Text: stub, Title: stub, Paragraph: stub };
  const Space = stub; Space.Compact = stub;
  const Empty = ({ description }) => React.createElement('div', null, description);
  const Table = props => { captured.table = props; return React.createElement('div', null, props.dataSource.length ? props.dataSource.map(row => React.createElement('div', { key: row._id }, props.columns.map(column => React.createElement('span', { key: column.key }, column.render ? column.render(row[column.dataIndex], row) : row[column.dataIndex])))) : props.locale?.emptyText); };
  const Drawer = props => { captured.drawer = props; return React.createElement('aside', null, props.children); };
  const Descriptions = props => { captured.descriptions = props.items; return React.createElement('dl', null, props.items.map(item => React.createElement('dd', { key: item.key }, item.children))); };
  const deps = {
    antd: { Alert: props => React.createElement('div', { role: 'alert' }, props.message), Badge: stub, Button, Checkbox: { Group: stub }, Collapse: stub, DatePicker, Descriptions, Drawer, Empty, Input, Pagination: stub, Popover: stub, Select: stub, Space, Spin: stub, Table, Tag: props => React.createElement('span', { 'data-color': props.color }, props.children), Timeline: stub, Typography, message: { error() {} } },
    '@ant-design/icons': { BellOutlined: stub, ReloadOutlined: stub, SettingOutlined: stub },
    'react-router-dom': { Link: stub, useNavigate: () => () => {}, useSearchParams: () => [new URLSearchParams(), () => {}] },
    'react-redux': { useSelector: () => ({ role }) }, '@/redux/auth/selectors': { selectCurrentAdmin: () => {} },
    '@/locale/useLanguage': () => key => key,
    '@/apps/navigation': { canAccess: () => true },
    '@/components/administration/AdministrationFrame': stub,
    '@/components/infra/useInfraResource': endpoint => ({ data: endpoint?.includes('/summary') ? {} : endpoint?.includes('/incidents/') ? incident : endpoint?.includes('technicians') || endpoint?.includes('/rules') || endpoint?.includes('/departments') ? [] : data, pagination: { count: data.length }, error, loading: false, refresh() {} }),
    '@/modules/DatabaseModule/useDatabaseResource': { useDebouncedValue: value => value },
    './api': { ...api, alertMutation: async (...args) => captured.mutations.push(args) }, './AlertDetail': stub, './alert-center.css': {},
  };
  return { captured, deps };
}
test('alert center renders an empty state, filters, pagination and bulk controls', () => {
  const { deps, captured } = fixture();
  const Page = load('modules/AlertCenter/index.jsx', deps).default;
  const html = renderToStaticMarkup(React.createElement(Page));
  assert.ok(html.includes('ac_empty')); assert.ok(html.includes('ac_clear')); assert.ok(html.includes('ac_mark_all'));
  assert.equal(captured.table.pagination.pageSize, 20); assert.equal(captured.table.pagination.showSizeChanger, true);
  assert.equal(captured.table.rowKey, '_id');
});
test('severity and unread indicators remain separate; read-only users have no acknowledge action', () => {
  const { deps, captured } = fixture({ role: 'readOnly', data: [{ _id: 'one', severity: 'CRITICAL', status: 'ACTIVE', ip4: '192.0.2.1', firstDetectedAt: '2026-01-01', acknowledgement: 'UNACKNOWLEDGED', read: false }] });
  const Page = load('modules/AlertCenter/index.jsx', deps).default;
  const html = renderToStaticMarkup(React.createElement(Page));
  assert.ok(html.includes('data-color="red"')); assert.ok(html.includes('alert-read-dot'));
  assert.equal(captured.table.rowClassName({ read: false }), 'alert-unread'); assert.equal(captured.table.rowClassName({ read: true }), '');
  assert.ok(!captured.buttons.some(b => b.children === 'ac_acknowledge'));
});
test('API errors render a retry state rather than a fake healthy result', () => {
  const { deps } = fixture({ error: true });
  const Page = load('modules/AlertCenter/index.jsx', deps).default;
  assert.ok(renderToStaticMarkup(React.createElement(Page)).includes('ac_load_failed'));
});
test('active detail exposes acknowledge but no close action; button calls lifecycle API', async () => {
  const incident = { _id: 'one', message: 'Unreachable', severity: 'CRITICAL', status: 'ACTIVE', acknowledgement: 'UNACKNOWLEDGED', ip4: '192.0.2.1', source: 'ping', occurrenceCount: 2, firstDetectedAt: '2026-01-01', events: [], read: false };
  const { deps, captured } = fixture({ incident });
  const Detail = load('modules/AlertCenter/AlertDetail.jsx', deps).default;
  renderToStaticMarkup(React.createElement(Detail, { id: 'one', canManage: true, onChanged() {}, onClose() {} }));
  assert.equal(captured.drawer.width, 760);
  assert.ok(!captured.buttons.some(b => b.children === 'ac_close'));
  await captured.buttons.find(b => b.children === 'ac_acknowledge').onClick();
  assert.equal(captured.mutations[0][0], 'incidents/one/actions'); assert.equal(captured.mutations[0][1].action, 'acknowledge');
});
test('duration stops at technical recovery even after administrative reopening', () => {
  const record = { firstDetectedAt: '2026-01-01T00:00:00Z', recoveredAt: '2026-01-01T01:30:00Z', status: 'CLOSED' };
  assert.equal(api.duration(record), '1h 30m'); assert.equal(api.duration({ ...record, status: 'RECOVERED' }), '1h 30m');
});
