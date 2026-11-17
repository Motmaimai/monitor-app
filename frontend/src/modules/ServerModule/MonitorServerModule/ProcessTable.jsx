import { useMemo, useState } from 'react';
import dayjs from 'dayjs';
import { Alert, Button, Card, DatePicker, Descriptions, Empty, Select, Space, Table, Tag, Typography, message, theme } from 'antd';
import { FileExcelOutlined, ReloadOutlined } from '@ant-design/icons';
import { Excel } from 'antd-table-saveas-excel';
import useLanguage from '@/locale/useLanguage';
import { useMonitorContext } from '@/context/monitor';
import useInfraResource from '@/components/infra/useInfraResource';
import TelemetryChart from '@/components/infra/TelemetryChart';
import { formatDatetime, formatSizeUnits } from '@/utils/helpers';
import { formatUptime, formatRate } from '@/utils/serverHealth';
import ServerResourceSummary from './ServerResourceSummary';
import { chartSeries, mounts, number, percentText, summary, volumes } from './resourceData';
import './resources.css';

const bytes = value => number(value) == null ? '—' : formatSizeUnits(Number(value));
function Meter({ value, hint }) {
  return <div className="sr-cell-meter"><span>{percentText(value)}</span>{value != null && <div className="sr-cell-meter-track"><span style={{ width: `${value}%` }} /></div>}{hint && <small>{hint}</small>}</div>;
}
function VolumeTable({ snapshot }) {
  const t = useLanguage();
  return <Table className="sr-volume-table" size="small" rowKey="key" pagination={false} scroll={{ x: 600 }} dataSource={volumes(snapshot)} columns={[
    { title: t('sr_mount'), dataIndex: 'key', width: 100 },
    { title: t('capacity'), dataIndex: 'total', render: bytes },
    { title: t('usage'), dataIndex: 'used', render: bytes },
    { title: t('free'), dataIndex: 'free', render: bytes },
    { title: t('rate_usage'), dataIndex: 'percent', render: value => <Meter value={value} /> },
  ]} />;
}

export default function ProcessTable({ selectedItem, latest, onRefreshLatest }) {
  const t = useLanguage();
  const { token } = theme.useToken();
  const { state } = useMonitorContext();
  const [hours, setHours] = useState(24);
  const [range, setRange] = useState(null);
  const [page, setPage] = useState(1);
  const [items, setItems] = useState(20);
  const [mount, setMount] = useState('');
  const [exporting, setExporting] = useState(false);
  const windowQuery = new URLSearchParams({ ip4: selectedItem.ip4, ...(range ? { from: +range[0], to: +range[1] } : { hours }) }).toString();
  const history = useInfraResource(`server-process/resource-history?${windowQuery}&page=${page}&items=${items}`, { auto: state.isAuto });
  const report = useInfraResource(`server-process/report?${windowQuery}&bucket=hour`, { auto: state.isAuto });
  const rows = history.data || [];
  const availableMounts = useMemo(() => mounts(report.data, latest), [report.data, latest]);
  const selectedMount = availableMounts.includes(mount) ? mount : availableMounts[0];
  const daily = range && +range[1] - +range[0] > 31 * 86400000;
  const refresh = () => { history.refresh(); report.refresh(); onRefreshLatest?.(); };
  const setWindow = value => {
    if (!value) { setRange(null); setHours(24); setPage(1); return; }
    if (+value[1] <= +value[0] || +value[1] - +value[0] > 366 * 86400000) { message.error(t('sr_range_error')); return; }
    setRange(value); setPage(1);
  };
  const exportPage = () => {
    if (!rows.length) return;
    setExporting(true);
    try {
      new Excel().addSheet('server-process').addColumns([
        { title: 'IP', dataIndex: 'ip4' }, { title: t('created'), dataIndex: 'created' },
        { title: 'CPU (%)', dataIndex: 'cpu' }, { title: 'RAM (%)', dataIndex: 'memory' },
        { title: t('sr_volumes'), dataIndex: 'disks' },
      ]).addDataSource(rows.map(row => ({ ip4: row.ip4, created: formatDatetime(row.created), cpu: summary(row).cpu, memory: summary(row).memory,
        disks: volumes(row).map(disk => `${disk.key}: ${percentText(disk.percent)} (${bytes(disk.used)} / ${bytes(disk.total)})`).join('; ') }))).saveAs('ServerProcess.xlsx');
    } catch { message.error(t('sr_export_error')); }
    finally { setExporting(false); }
  };
  const columns = [
    { title: t('created'), dataIndex: 'created', width: 195, render: formatDatetime },
    { title: 'CPU', key: 'cpu', width: 140, render: (_, row) => <Meter value={summary(row).cpu} hint={row.cpu?.peakLoad != null ? `${t('cpu_peak')}: ${percentText(number(row.cpu.peakLoad))}` : null} /> },
    { title: 'RAM', key: 'memory', width: 200, render: (_, row) => <Meter value={summary(row).memory} hint={`${bytes(row.memory?.usage)} / ${bytes(row.memory?.total)}`} /> },
    { title: t('sr_volumes'), key: 'disks', width: 300, render: (_, row) => <Space size={[4, 4]} wrap>{volumes(row).length ? volumes(row).map(disk => <Tag key={disk.key}>{disk.key} · {percentText(disk.percent)}</Tag>) : '—'}</Space> },
    { title: 'Uptime', dataIndex: 'uptime', width: 120, render: value => number(value) == null ? '—' : formatUptime(value) },
  ];
  const expanded = row => <div className="sr-history-expand">
    <Descriptions size="small" column={{ xs: 1, md: 3 }} items={[
      { key: 'rx', label: t('network_in'), children: number(row.network?.rxSec) == null ? '—' : formatRate(Number(row.network.rxSec)) },
      { key: 'tx', label: t('network_out'), children: number(row.network?.txSec) == null ? '—' : formatRate(Number(row.network.txSec)) },
      { key: 'agent', label: 'Agent', children: row.agentVersion || '—' },
    ]} />
    <VolumeTable snapshot={row} />
    {!!row.services?.length && <Space wrap style={{ marginTop: 12 }}>{row.services.map(service => <Tag key={service.name} color={service.missing || typeof service.running !== 'boolean' ? 'default' : service.running ? 'green' : 'red'}>{service.name} · {t(service.missing || typeof service.running !== 'boolean' ? 'status_unknown' : service.running ? 'status_online' : 'status_offline')}</Tag>)}</Space>}
  </div>;
  const empty = <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description={t('sr_no_window_data')} />;
  return <div className="server-resources" style={{ '--sr-bg': token.colorBgContainer, '--sr-primary': token.colorPrimary }}>
    <ServerResourceSummary latest={latest} />
    <div className="sr-toolbar"><Space wrap>
      <Select aria-label={t('sr_window')} value={range ? 'custom' : hours} style={{ width: 170 }} onChange={value => { setHours(value); setRange(null); setPage(1); }} options={[{ value: 24, label: t('sr_24h') }, { value: 168, label: t('sr_7d') }, { value: 720, label: t('sr_30d') }, ...(range ? [{ value: 'custom', label: t('sr_custom'), disabled: true }] : [])]} />
      <DatePicker.RangePicker showTime value={range} onChange={setWindow} />
      {latest?.created && <Button onClick={() => { const end = +new Date(latest.created); setWindow([dayjs(end - 86400000), dayjs(end)]); }}>{t('sr_last_known')}</Button>}
    </Space><Button icon={<ReloadOutlined />} onClick={refresh} loading={history.loading || report.loading}>{t('refresh')}</Button></div>
    <div className="sr-help">{t('sr_hourly_source')} · {t(daily ? 'sr_daily_average' : 'sr_hourly_average')} · {t('sr_chart_independent')}</div>
    {(history.error || report.error) && <Alert type="error" showIcon message={t('sr_load_error')} action={<Button onClick={refresh}>{t('refresh')}</Button>} style={{ marginBottom: 16 }} />}
    <div className="sr-chart-grid">{[['cpu', 'CPU'], ['memory', 'RAM']].map(([metric, label]) => <Card key={metric} size="small" loading={report.loading && !report.data}><TelemetryChart title={`${label} · ${t('sr_average')}`} points={chartSeries(report.data, metric)} unit="%" fixedDomain={[0, 100]} maxGapMs={daily ? 3 * 86400000 : undefined} /></Card>)}</div>
    <div className="sr-chart-grid">
      <Card size="small" loading={report.loading && !report.data} extra={null}>
        <Space style={{ marginBottom: 12 }}><Typography.Text type="secondary">{t('sr_mount')}</Typography.Text><Select aria-label={t('sr_mount')} value={selectedMount} style={{ minWidth: 130 }} disabled={!availableMounts.length} options={availableMounts.map(value => ({ value, label: value }))} onChange={setMount} /></Space>
        <TelemetryChart title={`${t('rate_usage')} · ${selectedMount || '—'}`} points={chartSeries(report.data, 'disk', selectedMount)} unit="%" fixedDomain={[0, 100]} maxGapMs={daily ? 3 * 86400000 : undefined} />
      </Card>
      <Card size="small" title={t('sr_latest_volumes')}><VolumeTable snapshot={latest} /><Typography.Paragraph type="secondary" style={{ marginTop: 12, marginBottom: 0 }}>{t('sr_disk_note')}</Typography.Paragraph></Card>
    </div>
    <Card className="sr-history" size="small" title={t('sr_history')} extra={<Button icon={<FileExcelOutlined />} disabled={!rows.length || history.loading} loading={exporting} onClick={exportPage}>{t('sr_export_page')}</Button>}>
      <Table size="small" rowKey="_id" columns={columns} dataSource={rows} loading={history.loading} scroll={{ x: 1000, y: 420 }} expandable={{ expandedRowRender: expanded, rowExpandable: () => true }} locale={{ emptyText: empty }} pagination={{ current: page, pageSize: items, total: history.pagination?.count || 0, showSizeChanger: true, pageSizeOptions: [10, 20, 50, 100], onChange: (next, size) => { setPage(size !== items ? 1 : next); setItems(size); } }} />
    </Card>
  </div>;
}
