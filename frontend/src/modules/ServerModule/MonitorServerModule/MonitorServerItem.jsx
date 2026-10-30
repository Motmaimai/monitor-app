import { useEffect, useState } from 'react';
import { Tabs } from 'antd';
import useLanguage from '@/locale/useLanguage';
import { request } from '@/request';
import { DeviceLocation } from '@/components/infra';
import ServerInformation from './ServerInfomation';
import ProcessTable from './ProcessTable';
import ServerOverviewTab from './tabs/ServerOverviewTab';
import ServerHardwareTab from './tabs/ServerHardwareTab';
import ServerNetworkTab from './tabs/ServerNetworkTab';
import ServerStorageTab from './tabs/ServerStorageTab';

export default function MonitorServerItem({ selectedItem }) {
  const translate = useLanguage();
  const [latest, setLatest] = useState(null);
  const [loaded, setLoaded] = useState(false);

  // Bản ghi tài nguyên mới nhất (server-process/findIp) cho các tab Tổng quan / Mạng / Lưu trữ
  useEffect(() => {
    if (!selectedItem?.ip4) return;
    request.get({ entity: `server-process/findIp/${selectedItem.ip4}` }).then((res) => {
      setLatest(res?.success ? res.result : null);
      setLoaded(true);
    });
  }, [selectedItem?.ip4]);

  const items = [
    {
      key: 'overview',
      label: translate('tab_overview'),
      children: (
        <div className="infra-stack">
          <ServerOverviewTab server={selectedItem} latest={latest} loaded={loaded} />
          <ServerInformation selectedItem={selectedItem} />
        </div>
      ),
    },
    { key: 'hardware', label: translate('tab_hardware'), children: <ServerHardwareTab server={selectedItem} /> },
    { key: 'network', label: translate('tab_network'), children: <ServerNetworkTab server={selectedItem} latest={latest} /> },
    { key: 'storage', label: translate('tab_storage'), children: <ServerStorageTab server={selectedItem} latest={latest} /> },
    { key: 'monitoring', label: translate('tab_monitoring'), children: <ProcessTable selectedItem={selectedItem} /> },
    { key: 'location', label: translate('location'), children: <DeviceLocation device={selectedItem} /> },
  ];

  return <Tabs className="infra-detail-tabs" items={items} />;
}
