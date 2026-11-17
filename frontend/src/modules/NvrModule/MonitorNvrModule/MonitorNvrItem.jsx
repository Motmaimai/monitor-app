import { Tabs } from 'antd';
import useLanguage from '@/locale/useLanguage';
import NvrInfo from '@/components/NvrInfo';
import ConnectivityView from '@/components/infra/ConnectivityView';
import { DeviceLocation } from '@/components/infra';

export default function MonitorNvrItem({ config, selectedItem }) {
  const t = useLanguage();
  return <Tabs className="infra-detail-tabs" destroyInactiveTabPane items={[
    { key: 'channels', label: t('tab_device_channels'), children: <NvrInfo key={selectedItem.ip4} ip4={selectedItem.ip4} /> },
    { key: 'connectivity', label: t('tab_connectivity'), children: <ConnectivityView entity={config.entity} device={selectedItem} /> },
    { key: 'location', label: t('location'), children: <DeviceLocation device={selectedItem} /> },
  ]} />;
}
