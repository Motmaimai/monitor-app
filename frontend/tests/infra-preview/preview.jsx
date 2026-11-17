// Standalone visual test fixture. Not imported by any production route or build entry.
import React, { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { Provider } from 'react-redux';
import { createStore } from 'redux';
import { MemoryRouter } from 'react-router-dom';
import { Button, Segmented, Space, theme } from 'antd';
import { MonitorContextProvider, useMonitorContext } from '@/context/monitor';
import en from '@/locale/translation/en_us';
import vi from '@/locale/translation/vi_vn';
import DeviceConnection from '@/components/infra/DeviceConnection';
import DeviceDetailHeader from '@/components/infra/DeviceDetailHeader';
import MonitorUpsItem from '@/modules/UpsModule/MonitorUpsModule/MonitorUpsItem';
import MonitorSwitchItem from '@/modules/SwitchModule/MonitorSwitchModule/MonitorSwitchItem';
import MonitorNvrItem from '@/modules/NvrModule/MonitorNvrModule/MonitorNvrItem';
import MonitorHubItem from '@/modules/HubModule/MonitorHubModule/MonitorHubItem';
import '@/style/partials/infra.css';
import '@/components/infra/detail.css';

const store = createStore((state = { translate: { result: en }, auth: { current: { role: 'readOnly' } } }, action) =>
  action.type === 'preview-language' ? { ...state, translate: { result: action.value === 'vi' ? vi : en } } : state);
const views = { ups: MonitorUpsItem, switch: MonitorSwitchItem, nvr: MonitorNvrItem, hub: MonitorHubItem };
const names = { ups: 'UPS · Operations rack', switch: 'Core access switch', nvr: 'NVR · Production floor', hub: 'Distribution hub' };
function Preview() {
  const [entity, setEntity] = useState('ups');
  const [dark, setDark] = useState(false);
  const { monitorContextAction } = useMonitorContext();
  const { token } = theme.useToken();
  useEffect(() => { monitorContextAction.isAuto.stop(); monitorContextAction.theme.light(); }, []);
  const device = { _id: '0123456789abcdef01234567', ip4: '192.0.2.20', title: names[entity], part: { name: 'IT Operations' }, isReport: true,
    mib_tree: [{ oid: '1.3.6.1.2.1.1.1.0', type: 'string', description: 'System description', order: 1 }], ping: { alive: true, time: 2 } };
  const View = views[entity];
  return <div style={{ padding: 20, background: token.colorBgLayout, color: token.colorText, minHeight: '100vh', fontFamily: token.fontFamily }}>
    <Space wrap style={{ marginBottom: 18 }}><Segmented value={entity} onChange={setEntity} options={[{ value: 'ups', label: 'UPS' }, { value: 'switch', label: 'Switch' }, { value: 'nvr', label: 'NVR' }, { value: 'hub', label: 'Hub' }]} />
      <Button onClick={() => { const next = !dark; setDark(next); monitorContextAction.theme[next ? 'dark' : 'light'](); }}>{dark ? 'Light theme' : 'Dark theme'}</Button>
      <Button onClick={() => store.dispatch({ type: 'preview-language', value: store.getState().translate.result === en ? 'vi' : 'en' })}>EN / VI</Button>
    </Space>
    <DeviceConnection key={entity} ip4={device.ip4}><div className="infra-detail-workspace"><DeviceDetailHeader entity={entity} device={device} /><View key={entity} config={{ entity }} selectedItem={device} /></div></DeviceConnection>
  </div>;
}
createRoot(document.getElementById('root')).render(<Provider store={store}><MemoryRouter><MonitorContextProvider><Preview /></MonitorContextProvider></MemoryRouter></Provider>);
