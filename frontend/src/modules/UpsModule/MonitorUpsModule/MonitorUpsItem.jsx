import { Tabs } from 'antd';
import { DeviceLocation } from '@/components/infra';
import useLanguage from '@/locale/useLanguage';
import SnmpPanel from '@/components/infra/SnmpPanel';
import UpsStatusView from './UpsStatusView';
import HistoryTable from './HistoryTable';
import EventLog from './EventLog';

export default function MonitorUpsItem({ config, selectedItem }) {
  const t = useLanguage();
  return <Tabs className="infra-detail-tabs" destroyInactiveTabPane items={[
    { key: 'status', label: t('tab_power_status'), children: <UpsStatusView selectedItem={selectedItem} /> },
    { key: 'snmp', label: t('tab_snmp'), children: <SnmpPanel entity={config.entity} selectedItem={selectedItem} /> },
    { key: 'history', label: t('tab_history'), children: <HistoryTable selectedItem={selectedItem} /> },
    { key: 'events', label: t('tab_events'), children: <EventLog selectedItem={selectedItem} /> },
    { key: 'location', label: t('location'), children: <DeviceLocation device={selectedItem} /> },
  ]} />;
}
