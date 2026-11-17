import { Alert, Card, Descriptions, Progress, Tag } from 'antd';
import useLanguage from '@/locale/useLanguage';
import { useMonitorContext } from '@/context/monitor';
import useInfraResource from '@/components/infra/useInfraResource';
import { DetailMetrics, DetailToolbar, ResourceError } from '@/components/infra/DetailPrimitives';
import { metricText, numeric, snmpText } from '@/components/infra/detailData';
import { switchReason } from '@/utils/helpers';

export default function UpsStatusView({ selectedItem }) {
  const t = useLanguage();
  const { state } = useMonitorContext();
  const resource = useInfraResource(`ups/getInfo/${selectedItem._id}`, { auto: state.isAuto, interval: 60000 });
  const ups = resource.data;
  const capacity = numeric(ups?.battery?.capacity, 10);
  const temperature = numeric(ups?.battery?.temperature, 10);
  const runtime = numeric(ups?.battery?.runtime, 6000);
  const load = numeric(ups?.output?.load);
  const replacement = numeric(ups?.battery?.replace);
  const item = (key, value) => ({ key, label: t(key), children: value ?? '—' });
  return <>
    <DetailToolbar title={snmpText(ups?.type ?? selectedItem.type ?? t('general_ups_monitoring_info'))} resource={resource} />
    <ResourceError resource={resource} />
    {replacement === 2 && <Alert showIcon type="error" message={t('detail_replace_battery')} style={{ marginBottom: 14 }} />}
    <DetailMetrics items={[
      { label: t('battery_capacity'), value: metricText(capacity, '%'), children: <Progress percent={Math.max(0, Math.min(100, capacity ?? 0))} showInfo={false} size="small" strokeColor={capacity == null ? '#bfbfbf' : capacity <= 20 ? '#ff4d4f' : '#52c41a'} /> },
      { label: t('runtime_remaining'), value: metricText(runtime, 'min', 1) },
      { label: t('battery_temperature'), value: metricText(temperature, '°C') },
      { label: t('output_load'), value: metricText(load, '%'), children: <Progress percent={Math.max(0, Math.min(100, load ?? 0))} showInfo={false} size="small" strokeColor={load == null ? '#bfbfbf' : load >= 90 ? '#ff4d4f' : '#1677ff'} /> },
    ]} />
    <div className="infra-detail-grid">
      <Card size="small" title={t('ups_input')}><Descriptions size="small" column={1} items={[
        item('input_voltage', metricText(ups?.input?.voltage, 'VAC')), item('input_frequency', metricText(ups?.input?.frequency, 'Hz')),
        item('reason_for_last_transfer', ups?.input?.reason == null ? '—' : switchReason(String(ups.input.reason)) || String(ups.input.reason)),
      ]} /></Card>
      <Card size="small" title={t('ups_output')}><Descriptions size="small" column={1} items={[
        item('output_voltage', metricText(ups?.output?.voltage, 'VAC')), item('output_frequency', metricText(ups?.output?.frequency, 'Hz')),
        item('output_current', metricText(ups?.output?.current, 'A')),
      ]} /></Card>
    </div>
    <Card size="small" title={t('battery_information')}><Descriptions size="small" column={{ xs: 1, sm: 2, lg: 3 }} items={[
      item('battery_replace', <Tag color={replacement === 2 ? 'error' : replacement === 1 ? 'success' : 'default'}>{replacement === 1 ? t('detail_battery_ok') : replacement === 2 ? t('detail_replace_battery') : t('status_unknown')}</Tag>),
      item('last_self_test_result', ups?.diagnostics?.test_result === 1 ? <Tag color="success">{t('detail_test_passed')}</Tag> : ups?.diagnostics?.test_result === 2 ? <Tag color="error">{t('detail_test_failed')}</Tag> : t('status_unknown')),
      item('last_self_test_date', snmpText(ups?.diagnostics?.test_date)),
    ]} /></Card>
  </>;
}
