import { useMemo, useState } from 'react';
import { Badge, Card, Descriptions, Empty, Input, Segmented, Space, Table, Tag, Tooltip, Typography } from 'antd';
import { SearchOutlined } from '@ant-design/icons';
import useLanguage from '@/locale/useLanguage';
import { useMonitorContext } from '@/context/monitor';
import useInfraResource from './useInfraResource';
import { DetailMetrics, DetailToolbar, ResourceError } from './DetailPrimitives';
import { interfaceRows, networkSpeed } from './detailData';

export default function SwitchPortsPanel({ entity = 'switch', selectedItem, oid = '1.3.6.1.2.1.2.2' }) {
  const t = useLanguage();
  const { state } = useMonitorContext();
  const resource = useInfraResource(`${entity}/snmp/table-view/${selectedItem._id}/${oid}`, { auto: state.isAuto, interval: 60000 });
  const rows = useMemo(() => interfaceRows(resource.data), [resource.data]);
  const ports = rows.filter((row) => row.physical);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('all');
  const [selected, setSelected] = useState(null);
  const current = rows.find((row) => row.key === selected);
  const stateTag = (value) => <Tag color={value === 1 ? 'success' : value === 2 ? 'default' : 'warning'}>{value === 1 ? 'Up' : value === 2 ? 'Down' : t('status_unknown')}</Tag>;
  const filtered = rows.filter((row) => (filter === 'all' || (filter === 'physical' ? row.physical : row.admin === 1 && row.oper !== 1)) &&
    [row.name, row.index, row.mac].some((value) => String(value).toLowerCase().includes(search.trim().toLowerCase())));
  const columns = [
    { title: t('detail_interface'), dataIndex: 'name', sorter: (a, b) => a.name.localeCompare(b.name), render: (name, row) => <Typography.Link onClick={() => setSelected(row.key)}>{name}</Typography.Link> },
    { title: t('detail_index'), dataIndex: 'index', width: 90, sorter: (a, b) => Number(a.index) - Number(b.index) },
    { title: t('detail_link_speed'), dataIndex: 'speed', render: networkSpeed, sorter: (a, b) => (a.speed || 0) - (b.speed || 0), width: 130 },
    { title: 'MAC', dataIndex: 'mac', width: 190 },
    { title: t('detail_admin_state'), dataIndex: 'admin', render: stateTag, width: 140 },
    { title: t('detail_link_state'), dataIndex: 'oper', render: stateTag, width: 140 },
  ];
  const metric = (number) => resource.data ? number : '—';
  return <div>
    <DetailToolbar title={t('detail_interface_overview')} resource={resource} />
    <ResourceError resource={resource} />
    <DetailMetrics items={[
      { label: t('detail_physical_ports'), value: metric(ports.length) },
      { label: t('detail_links_up'), value: metric(ports.filter((row) => row.oper === 1).length), tone: 'good' },
      { label: t('detail_links_down'), value: metric(ports.filter((row) => row.oper !== 1).length) },
      { label: t('detail_admin_disabled'), value: metric(ports.filter((row) => row.admin === 2).length) },
    ]} />
    <Card size="small" title={t('detail_port_map')} extra={<Space size={14} wrap><Badge color="#52c41a" text="Up" /><Badge color="#faad14" text={t('detail_enabled_down')} /><Badge color="#8c8c8c" text={t('detail_disabled_unknown')} /></Space>}>
      {ports.length ? <div className="infra-port-rack">{ports.map((port) => <Tooltip key={port.key} title={`${port.name} · ifIndex ${port.index} · ${networkSpeed(port.speed)}`}>
        <button type="button" aria-pressed={selected === port.key} aria-label={`${port.name}: ${port.oper === 1 ? 'Up' : 'Down'}`} className={`infra-port ${port.oper === 1 ? 'up' : port.admin === 1 ? 'down' : ''} ${selected === port.key ? 'selected' : ''}`} onClick={() => setSelected(port.key)}>
          <span className="infra-port-name">{port.name.replace('GigabitEthernet', 'Gi').replace('FastEthernet', 'Fa').replace('TenGigabitEthernet', 'Te')}</span><span className="infra-port-speed">{networkSpeed(port.speed)}</span>
        </button>
      </Tooltip>)}</div> : <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description={t(resource.loading ? 'loading' : 'detail_no_ports')} />}
      {current ? <div className="infra-port-selection"><Descriptions size="small" column={{ xs: 1, md: 3 }} items={[
        { key: 'name', label: t('detail_interface'), children: current.name }, { key: 'index', label: 'ifIndex', children: current.index },
        { key: 'link', label: t('detail_link_state'), children: stateTag(current.oper) }, { key: 'admin', label: t('detail_admin_state'), children: stateTag(current.admin) },
        { key: 'speed', label: t('detail_link_speed'), children: networkSpeed(current.speed) }, { key: 'mac', label: 'MAC', children: current.mac },
      ]} /></div> : <div className="infra-view-caption" style={{ marginTop: 12 }}>{t('detail_select_port')}</div>}
    </Card>
    <div className="infra-detail-filters"><Input prefix={<SearchOutlined />} allowClear placeholder={t('detail_search_interfaces')} value={search} onChange={(event) => setSearch(event.target.value)} />
      <Segmented value={filter} onChange={setFilter} options={[{ value: 'all', label: t('detail_all_interfaces') }, { value: 'physical', label: t('detail_physical_ports') }, { value: 'down', label: t('detail_enabled_down') }]} /></div>
    <Table size="small" rowKey="key" dataSource={filtered} columns={columns} loading={resource.loading} scroll={{ x: 900 }}
      rowClassName={(row) => row.key === selected ? 'infra-selected-row' : ''} onRow={(row) => ({ onClick: () => setSelected(row.key) })}
      pagination={{ defaultPageSize: 20, showSizeChanger: true, pageSizeOptions: [10, 20, 50, 100], showTotal: (total) => `${total} ${t('detail_interfaces')}` }} />
  </div>;
}
