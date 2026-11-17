import { Tabs } from 'antd';
import { DeviceLocation } from '@/components/infra';
import useLanguage from '@/locale/useLanguage';
import SwitchPortsPanel from '@/components/infra/SwitchPortsPanel';
import SnmpPanel from '@/components/infra/SnmpPanel';
import IPAddressTable from './IPAddressTable';

export default function MonitorSwitchItem({ config, selectedItem }) {
  const t = useLanguage();
  return <Tabs className="infra-detail-tabs" destroyInactiveTabPane items={[
    { key: 'ports', label: t('tab_ports'), children: <SwitchPortsPanel entity={config.entity} selectedItem={selectedItem} /> },
    { key: 'snmp', label: t('tab_snmp'), children: <SnmpPanel entity={config.entity} selectedItem={selectedItem} /> },
    { key: 'arp', label: t('tab_ip_table'), children: <IPAddressTable entity={config.entity} selectedItem={selectedItem} /> },
    { key: 'location', label: t('location'), children: <DeviceLocation device={selectedItem} /> },
  ]} />;
}
