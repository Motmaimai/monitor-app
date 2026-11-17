const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const React = require('react');
const { renderToStaticMarkup } = require('react-dom/server');
const { transformSync } = require('esbuild');
function load(file, deps) {
  const code = transformSync(fs.readFileSync(path.join(__dirname, '../src/components/infra', file), 'utf8'), { loader: 'jsx', format: 'cjs', jsx: 'automatic' }).code;
  const context = vm.createContext({ module: { exports: {} }, require: name => {
    if (name in deps) return deps[name];
    if (['react', 'react/jsx-runtime'].includes(name)) return require(name);
    throw new Error(name);
  } });
  vm.runInContext(code, context); return context.module.exports;
}
function fixture(values = {}) {
  const capture = { items: [], buttons: [], lists: [], adds: [], removes: [] };
  const Context = React.createContext([]);
  const get = keys => keys.reduce((value, key) => value?.[key], values);
  const stub = ({ children }) => React.createElement('div', null, children);
  const Form = props => { capture.form = props; return React.createElement('form', null, props.children); };
  Form.Item = props => {
    const prefix = React.useContext(Context);
    if (typeof props.children === 'function') return props.children({ getFieldValue: get });
    capture.items.push(props);
    const name = [...prefix, ...(Array.isArray(props.name) ? props.name : [props.name])];
    const value = get(name) ?? props.initialValue;
    return React.createElement('label', null, props.label, props.name && React.isValidElement(props.children) ? React.cloneElement(props.children, { [props.valuePropName || 'value']: value }) : props.children);
  };
  Form.List = ({ name, initialValue, children }) => {
    const prefix = React.useContext(Context);
    const fullName = [...prefix, ...(Array.isArray(name) ? name : [name])];
    const rows = get(fullName) ?? initialValue ?? [];
    capture.lists.push({ fullName, count: rows.length });
    return React.createElement(Context.Provider, { value: fullName }, children(rows.map((_, index) => ({ name: index, key: index })), { add: value => capture.adds.push(value), remove: index => capture.removes.push(index) }));
  };
  const Input = props => React.createElement('input', { type: props.type, value: props.value ?? '', readOnly: true });
  Input.Password = props => React.createElement('input', { type: 'password', value: props.value ?? '', readOnly: true }); Input.TextArea = Input;
  const deps = {
    antd: { Form, Input, Row: stub, Col: stub, Switch: props => React.createElement('input', { type: 'checkbox', checked: props.checked, readOnly: true }), Button: props => { capture.buttons.push(props); return React.createElement('button', null, props.children); }, Select: stub, Space: stub, Tag: stub, Typography: { Text: stub }, theme: { useToken: () => ({ token: {} }) } },
    '@ant-design/icons': new Proxy({}, { get: () => stub }),
    '@/locale/useLanguage': () => key => key,
    'react-redux': { useSelector: () => ({ role: 'admin' }) }, '@/redux/auth/selectors': { selectCurrentAdmin() {} },
    '@/components/AutoCompleteAsync': stub,
    './DeviceFormSection': props => React.createElement('section', null, props.title, props.children),
    './SnmpOidEditor': stub,
    '@/utils/snmpType': [], '@/utils/colSpan': [],
    './editor.css': {},
  };
  return { capture, deps };
}
test('all five forms preserve required device/access fields and bind disabled reporting correctly', () => {
  for (const entity of ['server', 'ups', 'switch', 'nvr', 'hub']) {
    const { capture, deps } = fixture({ isReport: false });
    const DeviceForm = load('InfrastructureDeviceForm.jsx', deps).default;
    const html = renderToStaticMarkup(React.createElement(DeviceForm, { entity }));
    const fields = new Map(capture.items.map(item => [item.name, item]));
    for (const name of ['ip4', 'title', 'part', 'location']) assert.equal(fields.get(name).rules[0].required, true, `${entity}.${name}`);
    if (entity !== 'ups') { assert.equal(fields.get('isReport').valuePropName, 'checked'); assert.ok(!html.includes('checked=""')); }
    else assert.ok(!fields.has('isReport'));
    if (entity === 'ups' || entity === 'switch') assert.equal(fields.get('read_community').rules[0].required, entity === 'ups');
    if (entity === 'nvr') { assert.equal(fields.get('login_password').rules[0].required, true); assert.ok(html.includes('type="password"')); }
  }
});
test('OID editor does not append an extra row on mount and exposes saved table columns immediately', () => {
  const { capture, deps } = fixture({ mib_tree: [{ type: 'table', config: [{ title: 'Port', dataIndex: '1', key: 'port', render: '' }] }, { type: 'string', config: [] }] });
  const Editor = load('SnmpOidEditor.jsx', deps).default;
  const html = renderToStaticMarkup(React.createElement(Editor));
  assert.equal(capture.lists[0].count, 2); assert.equal(capture.adds.length, 0);
  assert.ok(html.includes('editor_table_column')); assert.ok(html.includes('Port'));
  const removeSecond = capture.buttons.find(button => button['aria-label'] === 'delete OID 2');
  removeSecond.onClick(); assert.equal(capture.removes[0], 1);
});
test('shared page actions submit the same form and preserve its payload', () => {
  const { capture, deps } = fixture(); let submitted = 0, cancelled, saved;
  deps['react-router-dom'] = { useNavigate: () => path => { cancelled = path; } };
  deps['./PageHeader'] = props => React.createElement('header', null, props.title, props.extra);
  const Editor = load('InfrastructureEditor.jsx', deps).default;
  const props = { config: { entity: 'nvr', PANEL_TITLE: 'NVR', ADD_NEW_ENTITY: 'Add NVR' }, form: { submit: () => submitted++ }, onFinish: payload => { saved = payload; } };
  renderToStaticMarkup(React.createElement(Editor, props));
  assert.equal(capture.form.layout, 'vertical');
  capture.buttons.filter(button => button.children === 'save').forEach(button => button.onClick()); assert.equal(submitted, 2);
  capture.buttons.find(button => button.children === 'cancel').onClick(); assert.equal(cancelled, '/nvr');
  const payload = { ip4: '192.0.2.1', isReport: false, mib_tree: [{ type: 'table', config: [{ key: 'port' }] }] };
  capture.form.onFinish(payload); assert.equal(saved, payload);
});
