import { useState } from 'react';
import { Alert, Button, Tabs } from 'antd';
import useLanguage from '@/locale/useLanguage';
import useInfraResource from '@/components/infra/useInfraResource';
import { useMonitorContext } from '@/context/monitor';
import { DeviceLocation } from '@/components/infra';
import ServerInformation from './ServerInfomation';
import ProcessTable from './ProcessTable';
import ServerOverviewTab from './tabs/ServerOverviewTab';
import ServerHardwareTab from './tabs/ServerHardwareTab';
import ServerNetworkTab from './tabs/ServerNetworkTab';
import ServerStorageTab from './tabs/ServerStorageTab';

export default function MonitorServerItem({ selectedItem }) {
  const translate = useLanguage();
  const [activeTab, setActiveTab] = useState('overview');
  const { state } = useMonitorContext();
  const telemetry = useInfraResource(`server-process/telemetry/${encodeURIComponent(selectedItem.ip4)}`, { auto: state.isAuto });
  const latest = telemetry.data?.snapshot;
  const loaded = !telemetry.loading && !telemetry.error;

  const items = [
    {
      key: 'overview',
      label: translate('tab_overview'),
      children: (
        <div className="infra-stack">
          <ServerOverviewTab latest={latest} loaded={loaded} onMonitor={() => setActiveTab('monitoring')} />
          <ServerInformation selectedItem={selectedItem} />
        </div>
      ),
    },
    { key: 'hardware', label: translate('tab_hardware'), children: <ServerHardwareTab server={selectedItem} /> },
    { key: 'network', label: translate('tab_network'), children: <ServerNetworkTab server={selectedItem} latest={latest} /> },
    { key: 'storage', label: translate('tab_storage'), children: <ServerStorageTab server={selectedItem} latest={latest} /> },
    { key: 'monitoring', label: translate('tab_monitoring'), children: activeTab === 'monitoring' ? <ProcessTable key={selectedItem.ip4} selectedItem={selectedItem} latest={latest} onRefreshLatest={telemetry.refresh} /> : null },
    { key: 'location', label: translate('location'), children: <DeviceLocation device={selectedItem} /> },
  ];

  return <>{telemetry.error && <Alert type="error" showIcon message={translate('sr_load_error')} action={<Button onClick={telemetry.refresh}>{translate('refresh')}</Button>} style={{ marginBottom: 12 }} />}<Tabs className="infra-detail-tabs" activeKey={activeTab} onChange={setActiveTab} items={items} /></>;
}
