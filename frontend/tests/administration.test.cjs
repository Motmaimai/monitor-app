const assert = require('node:assert/strict');
const { test } = require('node:test');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { transformSync } = require('esbuild');

function load(file, dependencies = {}, globals = {}) {
  const source = fs.readFileSync(path.join(__dirname, '../src', file), 'utf8');
  const code = transformSync(source, { format: 'cjs', loader: 'jsx', jsx: 'automatic' }).code;
  const context = vm.createContext({ module: { exports: {} }, ...globals, require: (name) => {
    if (name in dependencies) return dependencies[name];
    if (name === 'react/jsx-runtime' || name === 'dayjs') return require(name);
    throw new Error(name);
  } });
  vm.runInContext(code, context);
  return context.module.exports;
}

test('refresh and pagination normalize page values without treating click events as pagination', () => {
  const helpers = load('components/administration/tableHelpers.js');
  const valid = helpers.listOptions({ current: 3, pageSize: 50 });
  assert.equal(valid.page, 3); assert.equal(valid.items, 50);
  for (const value of [{}, { type: 'click' }, { current: -1, pageSize: 99999 }]) {
    const options = helpers.listOptions(value);
    assert.equal(options.page, 1); assert.equal(options.items, 20);
  }
});
test('UI actions follow the existing backend role permissions', () => {
  const { roleActions } = load('components/administration/tableHelpers.js');
  const { roles } = require('../../backend/middlewares/permission');
  for (const [role, permissions] of Object.entries(roles)) {
    const actions = roleActions(role);
    for (const [action, permission] of [['create', 'create'], ['edit', 'update'], ['delete', 'delete']]) assert.equal(actions[action], permissions.includes(permission), `${role}: ${action}`);
    assert.equal(actions.password, role === 'admin');
  }
  assert.ok(Object.values(roleActions('unknown')).every((value) => value === false));
});
test('column preferences reject invalid storage and keep stable nested column keys', () => {
  let stored = '{broken';
  const { loadHidden, columnKey } = load('components/administration/tableHelpers.js', {}, { localStorage: { getItem: () => stored } });
  assert.equal(loadHidden('admin').length, 0);
  stored = '{"unsafe":true}'; assert.equal(loadHidden('admin').length, 0);
  stored = '["email",null,123]'; assert.deepEqual(Array.from(loadHidden('admin')), ['email']);
  assert.equal(columnKey({ dataIndex: ['part', 'name'] }, 0), 'part.name');
  assert.equal(columnKey({ key: 'role', dataIndex: 'name' }, 0), 'role');
});
function readComponent(record, open = true) {
  return load('components/ReadItem/index.jsx', {
    antd: { Descriptions: () => null, Tag: () => null },
    'react-redux': { useSelector: (selector) => selector() },
    '@/context/crud': { useCrudContext: () => ({ state: { isReadBoxOpen: open } }) },
    '@/redux/crud/selectors': { selectCurrentItem: () => ({ result: record }) },
    '@/locale/useLanguage': () => (key) => key,
  }).default;
}
test('details display on the first open and preserve false, zero and nested fields', () => {
  const ReadItem = readComponent({ part: { name: 'Operations' }, enabled: false, rows: 0, role: 'admin' });
  const rendered = ReadItem({ config: { readColumns: [
    { title: 'Part', dataIndex: ['part', 'name'] }, { title: 'Enabled', dataIndex: 'enabled' },
    { title: 'Rows', dataIndex: 'rows' }, { title: 'Role', dataIndex: 'role', render: (value) => `role:${value}` },
  ] } });
  const items = rendered.props.items;
  assert.equal(items[0].children, 'Operations');
  assert.equal(items[1].children.props.children, 'no');
  assert.equal(items[2].children, 0);
  assert.equal(items[3].children, 'role:admin');
  assert.equal(readComponent(null)({ config: {} }), null);
  assert.equal(readComponent({}, false)({ config: {} }), null);
});
test('custom email details use the configured preview instead of raw generic fields', () => {
  const record = { emailName: 'Notification', emailBody: '<p>Test</p>' };
  const ReadItem = readComponent(record);
  const output = ReadItem({ config: { renderRead: (value) => ({ preview: value.emailName }) } });
  assert.equal(output.preview, 'Notification');
});
test('new administration labels are available in both languages without encoding loss', () => {
  const en = load('locale/translation/en_us.js').default;
  const vi = load('locale/translation/vi_vn.js').default;
  for (const key of Object.keys(en).filter((key) => key.startsWith('admin_') && !key.startsWith('admin_super'))) {
    assert.ok(vi[key], key);
    assert.ok(!vi[key].includes('?'), `Encoding: ${key}`);
  }
});
