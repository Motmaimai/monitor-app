import { Card, Descriptions } from 'antd';
import React, { useEffect, useState } from 'react';
import useLanguage from '@/locale/useLanguage';
import { formatDatetime, formatSizeUnits } from '@/utils/helpers';

export default function ServerInformation({ selectedItem }) {
  const translate = useLanguage();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(false);
  }, [selectedItem]);

  const os = selectedItem?.os;
  const cpu = selectedItem?.cpu;
  const ramTotal = Array.isArray(selectedItem?.memory)
    ? selectedItem.memory.reduce((sum, m) => sum + (m.size || 0), 0)
    : 0;

  // Các mục phần cứng chỉ hiện khi có dữ liệu (server cập nhật bởi server-agent).
  const items = [
    { key: 'server', label: translate('server'), children: selectedItem?.ip4 },
    { key: 'part', label: translate('part'), children: selectedItem?.part?.name },
    selectedItem?.created && {
      key: 'created',
      label: translate('created'),
      children: formatDatetime(selectedItem.created),
    },
    selectedItem?.hostname && {
      key: 'hostname',
      label: 'Hostname',
      children: selectedItem.hostname,
    },
    os?.distro && {
      key: 'os',
      label: 'OS',
      children: `${os.distro} ${os.release || ''} (${os.arch || ''})`,
    },
    cpu?.brand && {
      key: 'cpu',
      label: 'CPU',
      children: `${cpu.manufacturer || ''} ${cpu.brand} · ${cpu.physicalCores}C/${cpu.cores}T · ${
        cpu.processors
      } socket`,
    },
    ramTotal > 0 && { key: 'ram', label: 'RAM', children: formatSizeUnits(ramTotal) },
    (selectedItem?.manufacturer || selectedItem?.model) && {
      key: 'model',
      label: 'Model',
      children: `${selectedItem.manufacturer || ''} ${selectedItem.model || ''} ${
        selectedItem.serial ? `(S/N ${selectedItem.serial})` : ''
      }`,
    },
    selectedItem?.agentVersion && {
      key: 'agent',
      label: 'Agent',
      children: `v${selectedItem.agentVersion}${
        selectedItem.lastSeen ? ` · ${formatDatetime(selectedItem.lastSeen)}` : ''
      }`,
    },
  ].filter(Boolean);

  return (
    <Card
      loading={loading}
      title={translate('server_information')}
      bordered={false}
      style={{ width: '100%', margin: '10px 0px 10px 0px' }}
    >
      <Descriptions size="small" column={{ xs: 1, md: 2, xl: 3 }} items={items} />
    </Card>
  );
}
