import { Tabs } from 'antd';
import useLanguage from '@/locale/useLanguage';
import { DeviceLocation } from '@/components/infra';
import ConnectivityView from '@/components/infra/ConnectivityView';

export default function MonitorHubItem({ config, selectedItem }) {
  const t = useLanguage();
  return <Tabs className="infra-detail-tabs" destroyInactiveTabPane items={[
    { key: 'connectivity', label: t('tab_connectivity'), children: <ConnectivityView entity={config.entity} device={selectedItem} pingOnly /> },
    { key: 'location', label: t('location'), children: <DeviceLocation device={selectedItem} /> },
  ]} />;
}
