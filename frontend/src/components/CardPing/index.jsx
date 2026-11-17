import { Card, Collapse, Descriptions, Tag, Typography } from 'antd';
import useLanguage from '@/locale/useLanguage';
import useInfraResource from '@/components/infra/useInfraResource';
import useDeviceConnection from '@/components/infra/useDeviceConnection';
import { DetailMetrics, DetailToolbar, ResourceError } from '@/components/infra/DetailPrimitives';
import { metricText } from '@/components/infra/detailData';
import '@/components/infra/detail.css';

export default function CardPing({ ip4 }) {
  const t = useLanguage();
  const shared = useDeviceConnection();
  const matches = shared?.ip4 === ip4;
  const local = useInfraResource(`common/pingIp/${encodeURIComponent(ip4)}`, { enabled: !matches });
  const resource = matches ? shared : local;
  const data = resource.data;
  const known = typeof data?.alive === 'boolean';
  return <div className="infra-detail-workspace">
    <DetailToolbar title={t('tab_connectivity')} resource={resource} />
    <ResourceError resource={resource} />
    <DetailMetrics items={[
      { label: t(resource.error ? 'detail_last_result' : 'status'), value: known ? <Tag color={data.alive ? 'success' : 'error'}>{t(data.alive ? 'status_online' : 'status_offline')}</Tag> : '—' },
      { label: t('response_time'), value: data?.alive ? metricText(data.time, 'ms', 2) : '—' },
      { label: t('packet_loss'), value: metricText(data?.packetLoss, '%', 1) },
      { label: t('avg'), value: data?.alive ? metricText(data.avg, 'ms', 2) : '—' },
    ]} />
    <Card size="small" title={t('ping_information')}>
      <Descriptions column={{ xs: 1, sm: 2, lg: 3 }} size="small" items={[
        { key: 'target', label: t('ip_address'), children: <Typography.Text copyable>{ip4}</Typography.Text> },
        { key: 'host', label: t('host'), children: data?.host || '—' },
        { key: 'numeric', label: t('numeric_host'), children: data?.numeric_host || '—' },
        { key: 'min', label: t('min'), children: data?.alive ? metricText(data.min, 'ms', 2) : '—' },
        { key: 'max', label: t('max'), children: data?.alive ? metricText(data.max, 'ms', 2) : '—' },
        { key: 'deviation', label: t('stddev'), children: data?.alive ? metricText(data.stddev, 'ms', 2) : '—' },
      ]} />
    </Card>
    {data?.output && <Collapse style={{ marginTop: 12 }} items={[{ key: 'raw', label: t('raw_log'), children: <pre className="infra-ping-log">{data.output}</pre> }]} />}
  </div>;
}
