import { Alert, Button, Typography, theme } from 'antd';
import { LineChartOutlined } from '@ant-design/icons';
import useLanguage from '@/locale/useLanguage';
import { formatDatetime, formatSizeUnits } from '@/utils/helpers';
import { percentText, summary, number, percentage } from './resourceData';
import './resources.css';
export default function ServerResourceSummary({ latest, onMonitor }) {
  const t = useLanguage();
  const { token } = theme.useToken();
  const stats = summary(latest);
  const stale = latest?.created && Date.now() - +new Date(latest.created) > 2 * 3600000;
  const bytes = value => number(value) == null ? '—' : formatSizeUnits(Number(value));
  return <div className="server-resources" style={{ '--sr-bg': token.colorBgContainer }}>
    {latest?.collectorStatus?.disk?.status === 'error' && <Alert type="warning" showIcon message={t('sr_disk_collection_error')} description={latest.collectorStatus.disk.error} style={{ marginBottom: 12 }} />}
    {stale && <Alert type="warning" showIcon message={`${t('agent_data_stale')} · ${formatDatetime(latest.created)}`} style={{ marginBottom: 12 }} />}
    <div className="sr-summary-heading"><Typography.Text strong>{t('sr_latest_snapshot')}</Typography.Text>{onMonitor && <Button icon={<LineChartOutlined />} onClick={onMonitor}>{t('tab_monitoring')}</Button>}</div>
    <div className="sr-kpis">{[
      ['CPU', percentText(stats.cpu), latest?.cpu?.peakLoad != null ? `${t('cpu_peak')}: ${percentText(percentage(latest.cpu.peakLoad))}` : '—'],
      ['RAM', percentText(stats.memory), `${bytes(latest?.memory?.usage)} / ${bytes(latest?.memory?.total)}`],
      [t('fullest_disk'), stats.worst ? `${stats.worst.key} · ${percentText(stats.worst.percent)}` : '—', stats.worst ? `${t('free')}: ${bytes(stats.worst.free)}` : '—'],
      [t('last_report'), latest?.created ? formatDatetime(latest.created) : '—', latest?.agentVersion ? `Agent ${latest.agentVersion}` : t('sr_hourly_source')],
    ].map(([label, value, hint]) => <div className="sr-kpi" key={label}><Typography.Text type="secondary">{label}</Typography.Text><strong>{value}</strong><Typography.Text type="secondary">{hint}</Typography.Text></div>)}</div>
  </div>;
}
