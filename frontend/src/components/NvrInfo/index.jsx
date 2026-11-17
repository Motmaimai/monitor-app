import { useMemo, useState } from 'react';
import { Button, DatePicker, Descriptions, Input, Select, Spin, Table, Tabs, Tag, Typography, theme } from 'antd';
import { HistoryOutlined, SearchOutlined } from '@ant-design/icons';
import useLanguage from '@/locale/useLanguage';
import { useMonitorContext } from '@/context/monitor';
import { formatDatetime } from '@/utils/helpers';
import useInfraResource from '@/components/infra/useInfraResource';
import { DetailMetrics, DetailToolbar, ResourceError } from '@/components/infra/DetailPrimitives';

const DEVICE_FIELDS = {
  deviceName: 'name', model: 'detail_model', serialNumber: 'detail_serial', macAddress: 'detail_mac',
  firmwareVersion: 'detail_firmware', firmwareReleasedDate: 'detail_firmware_date', encoderVersion: 'detail_encoder',
  encoderReleasedDate: 'detail_encoder_date', deviceType: 'detail_device_type', deviceID: 'detail_device_id', telecontrolID: 'detail_control_id',
  storageNumber: 'detail_storage_count', channelNumber: 'detail_channel_count',
};
const EMPTY = [];

export default function NvrInfo({ ip4 }) {
  const t = useLanguage();
  const { token } = theme.useToken();
  const { state } = useMonitorContext();
  const [tab, setTab] = useState('channels');
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('all');
  const [channel, setChannel] = useState(null);
  const [dates, setDates] = useState(null);
  const [page, setPage] = useState({ current: 1, size: 20 });
  const encoded = encodeURIComponent(ip4);
  const channels = useInfraResource(`nvr/channel/${encoded}`, { auto: state.isAuto, interval: 60000 });
  const device = useInfraResource(`nvr/deviceInfo/${encoded}`, { enabled: tab === 'device' });
  const params = new URLSearchParams({ page: page.current, items: page.size });
  if (channel) { params.set('channelId', channel.id); if (channel.ip) params.set('channelIp', channel.ip); }
  if (dates?.[0] && dates?.[1]) { params.set('startTime', dates[0].startOf('day').toISOString()); params.set('endTime', dates[1].endOf('day').toISOString()); }
  const history = useInfraResource(`nvr/logSearch/${encoded}?${params}`, { enabled: tab === 'history' });
  const rows = Array.isArray(channels.data) ? channels.data : EMPTY;
  const online = rows.filter((row) => row.status?.online === true).length;
  const offline = rows.filter((row) => row.status?.online === false).length;
  const filtered = useMemo(() => rows.filter((row) => {
    const matches = [row.info?.name, row.info?.id, row.info?.sourceInputPortDescriptor?.ipAddress].some((value) => String(value ?? '').toLowerCase().includes(search.trim().toLowerCase()));
    return matches && (status === 'all' || (status === 'online' ? row.status?.online === true : status === 'offline' ? row.status?.online === false : row.status?.online == null));
  }), [rows, search, status]);
  const tag = (value) => <Tag color={value === true ? 'success' : value === false ? 'error' : 'default'}>{t(value === true ? 'status_online' : value === false ? 'status_offline' : 'status_unknown')}</Tag>;
  const openHistory = (row) => {
    setChannel({ id: row.info.id, name: row.info.name, ip: row.info.sourceInputPortDescriptor?.ipAddress });
    setPage((previous) => ({ ...previous, current: 1 })); setTab('history');
  };
  const columns = [
    { title: t('channel'), dataIndex: ['info', 'id'], width: 80, sorter: (a, b) => Number(a.info.id) - Number(b.info.id) },
    { title: t('detail_camera'), dataIndex: ['info', 'name'], render: (value) => <Typography.Text strong>{value || '—'}</Typography.Text>, sorter: (a, b) => String(a.info.name || '').localeCompare(String(b.info.name || '')) },
    { title: t('ip_address'), dataIndex: ['info', 'sourceInputPortDescriptor', 'ipAddress'], render: (value) => value ? <Typography.Text copyable>{value}</Typography.Text> : '—' },
    { title: t('detail_protocol'), dataIndex: ['info', 'sourceInputPortDescriptor', 'proxyProtocol'], width: 130 },
    { title: t('status'), dataIndex: ['status', 'online'], render: tag, width: 130 },
    { title: '', key: 'history', width: 130, render: (_, row) => <Button type="link" icon={<HistoryOutlined />} onClick={() => openHistory(row)}>{t('history')}</Button> },
  ];
  const currentResource = tab === 'history' ? history : tab === 'device' ? device : channels;
  const stat = (value) => channels.data ? value : '—';
  return <div className="infra-detail-workspace" style={{ '--detail-muted': token.colorTextSecondary, '--detail-line': token.colorBorderSecondary, '--detail-fill': token.colorFillQuaternary }}>
    <DetailToolbar title={t('detail_nvr_overview')} resource={currentResource} />
    <DetailMetrics items={[
      { label: t('detail_channel_count'), value: stat(rows.length) },
      { label: t('status_online'), value: stat(online), tone: 'good' },
      { label: t('status_offline'), value: stat(offline), tone: offline ? 'bad' : '' },
      { label: t('status_unknown'), value: stat(rows.length - online - offline) },
    ]} />
    <ResourceError resource={channels} />
    <Tabs activeKey={tab} onChange={setTab} destroyInactiveTabPane items={[
      { key: 'channels', label: t('detail_camera_channels'), children: <>
        <div className="infra-detail-filters"><Input prefix={<SearchOutlined />} allowClear placeholder={t('detail_search_camera')} value={search} onChange={(event) => setSearch(event.target.value)} />
          <Select aria-label={t('status')} value={status} onChange={setStatus} style={{ width: 190 }} options={['all', 'online', 'offline', 'unknown'].map((value) => ({ value, label: t(value === 'all' ? 'detail_all_states' : `status_${value}`) }))} /></div>
        <Table key={`${search}-${status}`} size="small" rowKey={(row) => String(row.info.id)} dataSource={filtered} columns={columns} loading={channels.loading} pagination={{ defaultPageSize: 20, showSizeChanger: true, pageSizeOptions: [10, 20, 50, 100] }} scroll={{ x: 850 }} />
      </> },
      { key: 'device', label: t('information'), children: <>
        <ResourceError resource={device} />
        {device.loading ? <div style={{ padding: 40, textAlign: 'center' }}><Spin /></div> : <Descriptions bordered size="small" column={{ xs: 1, sm: 2, xl: 3 }} items={Object.entries(DEVICE_FIELDS).map(([key, label]) => ({ key, label: t(label), children: device.data?.[key] == null ? '—' : String(device.data[key]) }))} />}
      </> },
      { key: 'history', label: t('detail_channel_history'), children: <>
        <div className="infra-detail-filters"><DatePicker.RangePicker value={dates} format="DD/MM/YYYY" onChange={(value) => { setDates(value); setPage((previous) => ({ ...previous, current: 1 })); }} />
          {channel && <Tag closable onClose={() => { setChannel(null); setPage((previous) => ({ ...previous, current: 1 })); }}>{channel.name || channel.id} · {channel.ip}</Tag>}
          <Typography.Text type="secondary">{t(dates ? 'detail_selected_dates' : 'detail_last_30_days')}</Typography.Text></div>
        <ResourceError resource={history} />
        <Table size="small" rowKey="_id" loading={history.loading} dataSource={history.data || EMPTY} scroll={{ x: 800 }} columns={[
          { title: t('created'), dataIndex: 'created', render: formatDatetime, width: 185 }, { title: t('channel'), dataIndex: 'channelId', width: 80 },
          { title: t('detail_camera'), dataIndex: 'channelName' }, { title: t('ip_address'), dataIndex: 'channelIp', width: 170 }, { title: t('status'), dataIndex: 'status', render: tag, width: 130 },
        ]} pagination={{ current: page.current, pageSize: page.size, total: history.pagination?.count || 0, showSizeChanger: true, pageSizeOptions: [10, 20, 50, 100] }} onChange={(pagination) => setPage({ current: pagination.current, size: pagination.pageSize })} />
      </> },
    ]} />
  </div>;
}
