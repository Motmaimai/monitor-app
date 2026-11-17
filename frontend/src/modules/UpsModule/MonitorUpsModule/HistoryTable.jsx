import { useMemo, useState } from 'react';
import { Button, Card, DatePicker, Segmented, Select, Space, Table } from 'antd';
import { DownloadOutlined } from '@ant-design/icons';
import { Excel } from 'antd-table-saveas-excel';
import useLanguage from '@/locale/useLanguage';
import { useMonitorContext } from '@/context/monitor';
import { formatDatetime } from '@/utils/helpers';
import useInfraResource from '@/components/infra/useInfraResource';
import { DetailToolbar, ResourceError } from '@/components/infra/DetailPrimitives';
import { metricText, numeric } from '@/components/infra/detailData';
import { trendPoints } from '@/components/infra/trendData';
import TelemetryChart from '@/components/infra/TelemetryChart';

const METRICS = {
  temperature: { field: 'battery.temperature', divisor: 10, unit: '°C', label: 'battery_temperature' },
  capacity: { field: 'battery.capacity', divisor: 10, unit: '%', label: 'battery_capacity', fixedDomain: [0, 100] },
  load: { field: 'output.load', divisor: 1, unit: '%', label: 'output_load', fixedDomain: [0, 100] },
  input: { field: 'input.voltage', divisor: 1, unit: 'VAC', label: 'input_voltage' },
  output: { field: 'output.voltage', divisor: 1, unit: 'VAC', label: 'output_voltage' },
};
export default function HistoryTable({ selectedItem }) {
  const t = useLanguage();
  const { state } = useMonitorContext();
  const [metric, setMetric] = useState('temperature');
  const [hours, setHours] = useState(24);
  const [dates, setDates] = useState(null);
  const [page, setPage] = useState({ current: 1, size: 20 });
  const chart = useInfraResource(`ups-history/trend?ups=${selectedItem._id}&hours=${hours}`, { auto: state.isAuto, interval: 60000 });
  const params = new URLSearchParams({ ups: selectedItem._id, page: page.current, items: page.size });
  if (dates?.[0] && dates?.[1]) { params.set('start', dates[0].startOf('day').toISOString()); params.set('end', dates[1].endOf('day').toISOString()); }
  const history = useInfraResource(`ups-history/list?${params}`);
  const config = METRICS[metric];
  const points = useMemo(() => trendPoints(chart.data, config.field, config.divisor), [chart.data, config]);
  const columns = [
    { title: t('created'), dataIndex: 'created', key: 'created', render: (value) => formatDatetime(value), width: 185 },
    { title: t('battery_capacity'), dataIndex: ['battery', 'capacity'], key: 'capacity', render: (value) => metricText(numeric(value, 10), '%') },
    { title: t('battery_temperature'), dataIndex: ['battery', 'temperature'], key: 'temperature', render: (value) => metricText(numeric(value, 10), '°C') },
    { title: t('runtime_remaining'), dataIndex: ['battery', 'runtime'], key: 'runtime', render: (value) => metricText(numeric(value, 6000), 'min') },
    { title: t('input_voltage'), dataIndex: ['input', 'voltage'], key: 'input', render: (value) => metricText(value, 'VAC') },
    { title: t('output_voltage'), dataIndex: ['output', 'voltage'], key: 'output', render: (value) => metricText(value, 'VAC') },
    { title: t('output_load'), dataIndex: ['output', 'load'], key: 'load', render: (value) => metricText(value, '%') },
  ];
  return <>
    <DetailToolbar title={t('detail_power_trends')} resource={chart} />
    <ResourceError resource={chart} />
    <Card size="small">
      <div className="infra-detail-filters"><Select aria-label={t('detail_chart_metric')} value={metric} onChange={setMetric} style={{ width: 240 }} options={Object.entries(METRICS).map(([key, value]) => ({ value: key, label: t(value.label) }))} />
        <Segmented value={hours} onChange={setHours} options={[{ value: 24, label: '24h' }, { value: 168, label: '7d' }, { value: 720, label: '30d' }]} /></div>
      <TelemetryChart points={points} title={t(config.label)} unit={config.unit} fixedDomain={config.fixedDomain} />
    </Card>
    <div className="infra-view-toolbar" style={{ marginTop: 18 }}><Space wrap><strong>{t('detail_saved_history')}</strong><DatePicker.RangePicker value={dates} onChange={(value) => { setDates(value); setPage((previous) => ({ ...previous, current: 1 })); }} format="DD/MM/YYYY" /></Space>
      <Button icon={<DownloadOutlined />} disabled={history.loading || !history.data?.length} onClick={() => new Excel().addSheet('ups-history').addColumns(columns).addDataSource(history.data, { str2Percent: true }).saveAs('UpsHistory.xlsx')}>{t('detail_export_page')}</Button></div>
    <ResourceError resource={history} />
    <Table size="small" rowKey="_id" columns={columns} dataSource={history.data || []} loading={history.loading} scroll={{ x: 1100 }}
      pagination={{ current: page.current, pageSize: page.size, total: history.pagination?.count || 0, showSizeChanger: true, pageSizeOptions: [10, 20, 50, 100] }} onChange={(pagination) => setPage({ current: pagination.current, size: pagination.pageSize })} />
  </>;
}
