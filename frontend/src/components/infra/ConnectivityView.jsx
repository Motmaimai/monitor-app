import { Typography } from 'antd';
import useLanguage from '@/locale/useLanguage';
import CardPing from '@/components/CardPing';
import InfoSection from './InfoSection';
import DeviceReporting from './DeviceReporting';

export default function ConnectivityView({ entity, device, pingOnly = false }) {
  const t = useLanguage();
  return <>
    {pingOnly && <Typography.Paragraph type="secondary" style={{ fontSize: 12 }}>{t('hub_ping_only_note')}</Typography.Paragraph>}
    <div className="infra-connectivity-layout">
      <InfoSection title={t('information')} column={1} items={[
        { label: t('name'), value: device.title }, { label: t('ip_address'), value: device.ip4 },
        { label: t('part'), value: device.part?.name },
        { label: t('is_report'), value: <DeviceReporting entity={entity} device={device} /> },
      ]} />
      <CardPing ip4={device.ip4} />
    </div>
  </>;
}
