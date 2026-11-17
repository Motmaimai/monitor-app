import { useEffect, useMemo, useState } from 'react';
import { Alert, Button, DatePicker, Empty, Input, Popover, Checkbox, Select, Space, Table, Tag, Typography, message } from 'antd';
import { BellOutlined, ReloadOutlined, SettingOutlined } from '@ant-design/icons';
import { Link, useSearchParams } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { selectCurrentAdmin } from '@/redux/auth/selectors';
import useLanguage from '@/locale/useLanguage';
import AdministrationFrame from '@/components/administration/AdministrationFrame';
import useInfraResource from '@/components/infra/useInfraResource';
import { useDebouncedValue } from '@/modules/DatabaseModule/useDatabaseResource';
import AlertDetail from './AlertDetail';
import { alertMutation, duration, severityColor, statusColor } from './api';
import './alert-center.css';

export default function AlertCenter() {
  const t = useLanguage();
  const { role } = useSelector(selectCurrentAdmin);
  const canManage = ['admin', 'staffAdmin', 'staff'].includes(role);
  const [params, setParams] = useSearchParams();
  const [search, setSearch] = useState('');
  const q = useDebouncedValue(search, 350);
  const [filters, setFilters] = useState({});
  const [range, setRange] = useState(null);
  const [page, setPage] = useState(1);
  const [items, setItems] = useState(20);
  const [sort, setSort] = useState({ sort: 'firstDetectedAt', order: 'desc' });
  const [selected, setSelected] = useState([]);
  const [busy, setBusy] = useState(false);
  const [hidden, setHidden] = useState([]);
  const query = useMemo(() => new URLSearchParams({ page, items, ...sort, ...(q ? { q } : {}), ...filters }).toString(), [page, items, sort, q, filters]);
  const resource = useInfraResource(`monitoring/incidents?${query}`, { auto: true });
  const summary = useInfraResource('monitoring/summary', { auto: true });
  const rules = useInfraResource('monitoring/rules');
  const departments = useInfraResource('monitoring/departments');
  const refresh = () => { resource.refresh(); summary.refresh(); };
  useEffect(() => { setPage(1); setSelected([]); }, [q, filters]);
  useEffect(() => {
    const changed = () => { resource.refresh(); summary.refresh(); };
    window.addEventListener('monitoring:changed', changed);
    return () => window.removeEventListener('monitoring:changed', changed);
  }, [resource.refresh, summary.refresh]);
  const filter = (key, value) => setFilters(previous => { const next = { ...previous }; if (value) next[key] = value; else delete next[key]; return next; });
  const bulk = async path => {
    setBusy(true);
    try { await alertMutation(path, path === 'read-all' ? {} : { ids: selected, ...(path === 'receipts' ? { read: true } : {}) }); setSelected([]); refresh(); }
    catch { message.error(t('ac_action_failed')); } finally { setBusy(false); }
  };
  const open = record => { setParams({ incident: record._id }); };
  const date = value => value ? new Date(value).toLocaleString() : '—';
  const columns = [
    { key: 'severity', title: t('ac_severity'), dataIndex: 'severity', width: 125, sorter: true, render: value => <Tag color={severityColor[value]}>{value}</Tag> },
    { key: 'deviceName', title: t('ac_device'), dataIndex: 'deviceName', width: 190, sorter: true, render: (value, r) => <Button type="link" style={{ padding: 0, height: 'auto', textAlign: 'start' }} onClick={() => open(r)}><span>{!r.read && <span className="alert-read-dot" aria-label={t('ac_unread')} />}<strong>{value || r.ip4}</strong><div><Typography.Text type="secondary">{r.ip4} · {r.deviceType}</Typography.Text></div></span></Button> },
    { key: 'message', title: t('ac_message'), dataIndex: 'message', width: 260, render: (value, r) => <><div>{value}</div><Typography.Text type="secondary">{r.resourceId || r.ruleId}</Typography.Text></> },
    { key: 'status', title: t('status'), dataIndex: 'status', width: 140, sorter: true, render: value => <Tag color={statusColor[value]}>{value}</Tag> },
    { key: 'ack', title: t('ac_acknowledgement'), dataIndex: 'acknowledgement', width: 170, render: value => <Tag>{t(value === 'ACKNOWLEDGED' ? 'ac_acknowledged' : 'ac_unacknowledged')}</Tag> },
    { key: 'firstDetectedAt', title: t('ac_first'), dataIndex: 'firstDetectedAt', width: 185, sorter: true, render: date },
    { key: 'duration', title: t('ac_duration'), width: 100, render: (_, r) => duration(r) },
    { key: 'assignedTo', title: t('ac_assigned'), dataIndex: 'assignedName', width: 150, render: value => value || '—' },
    { key: 'actions', title: t('actions'), width: 110, fixed: 'right', render: (_, r) => <Button size="small" onClick={() => open(r)}>{t('ac_details')}</Button> },
  ];
  const options = values => values.map(value => ({ value, label: value }));
  const kpis = [['activeCritical', 'ac_active_critical', '#cf1322'], ['activeWarning', 'ac_active_warning', '#ad6800'], ['unacknowledged', 'ac_unacknowledged'], ['recoveredToday', 'ac_recovered_today', '#389e0d'], ['unread', 'ac_unread', '#1677ff']];
  return <AdministrationFrame title={t('ac_title')} subtitle={t('ac_subtitle')} icon={<BellOutlined />} extra={<Space><Button icon={<ReloadOutlined />} onClick={refresh}>{t('refresh')}</Button>{['admin', 'staffAdmin'].includes(role) && <Link to="/alert-rules"><Button icon={<SettingOutlined />}>{t('ac_rules')}</Button></Link>}</Space>}>
    {(resource.error || summary.error) && <Alert type="error" showIcon message={t('ac_load_failed')} action={<Button onClick={refresh}>{t('refresh')}</Button>} />}
    <div className="alert-kpis">{kpis.map(([key, label, color]) => <div key={key} className="alert-kpi"><span>{t(label)}</span><strong style={{ color }}>{summary.data?.[key] ?? '—'}</strong>{key === 'recoveredToday' && <small>{summary.data?.dayTimezone || 'UTC+07:00'}</small>}</div>)}</div>
    <div className="alert-filters">
      <Input.Search allowClear placeholder={t('ac_search')} value={search} onChange={event => setSearch(event.target.value)} style={{ width: 250 }} />
      <Select allowClear placeholder={t('ac_severity')} value={filters.severity} options={options(['CRITICAL', 'WARNING', 'INFO'])} onChange={value => filter('severity', value)} />
      <Select allowClear placeholder={t('status')} value={filters.status} options={options(['ACTIVE', 'RECOVERED', 'CLOSED'])} onChange={value => filter('status', value)} />
      <Select allowClear placeholder={t('type')} value={filters.deviceType} options={options(['server', 'ups', 'switch', 'nvr', 'hub', 'device'])} onChange={value => filter('deviceType', value)} />
      <Select allowClear placeholder={t('ac_acknowledgement')} value={filters.acknowledgement} options={[{ value: 'ACKNOWLEDGED', label: t('ac_acknowledged') }, { value: 'UNACKNOWLEDGED', label: t('ac_unacknowledged') }]} onChange={value => filter('acknowledgement', value)} />
      <Select allowClear placeholder={t('ac_read_status')} value={filters.read} options={[{ value: 'read', label: t('ac_read') }, { value: 'unread', label: t('ac_unread') }]} onChange={value => filter('read', value)} />
      <Select allowClear showSearch optionFilterProp="label" placeholder={t('ac_rule_id')} value={filters.ruleId} style={{ width: 220 }} options={(rules.data || []).map(rule => ({ value: rule.ruleId, label: rule.name }))} onChange={value => filter('ruleId', value)} />
      <Select allowClear showSearch optionFilterProp="label" placeholder={t('department')} value={filters.department} options={(departments.data || []).map(part => ({ value: part.name, label: part.name }))} onChange={value => filter('department', value)} />
      <DatePicker.RangePicker value={range} onChange={value => { setRange(value); setFilters(previous => { const next = { ...previous }; if (value) { next.from = value[0].startOf('day').toISOString(); next.to = value[1].endOf('day').toISOString(); } else { delete next.from; delete next.to; } return next; }); }} />
      <Button onClick={() => { setFilters({}); setSearch(''); setRange(null); setPage(1); }}>{t('ac_clear')}</Button>
    </div>
    <div className="alert-table"><div className="alert-bulk"><Typography.Text type="secondary">{selected.length} {t('ac_selected')}</Typography.Text><Button disabled={!selected.length} loading={busy} onClick={() => bulk('receipts')}>{t('ac_mark_read')}</Button>{canManage && <Button disabled={!selected.length} loading={busy} onClick={() => bulk('acknowledge')}>{t('ac_acknowledge')}</Button>}<Button loading={busy} onClick={() => bulk('read-all')}>{t('ac_mark_all')}</Button><Popover trigger="click" content={<Checkbox.Group value={columns.filter(c => !hidden.includes(c.key)).map(c => c.key)} options={columns.map(c => ({ value: c.key, label: c.title, disabled: ['deviceName', 'actions'].includes(c.key) }))} onChange={visible => setHidden(columns.filter(c => !visible.includes(c.key)).map(c => c.key))} />}><Button>{t('ac_columns')}</Button></Popover></div>
      <Table rowKey="_id" size="middle" loading={resource.loading} dataSource={resource.data || []} columns={columns.filter(c => !hidden.includes(c.key))} rowClassName={record => record.read ? '' : 'alert-unread'} scroll={{ x: 1400 }} rowSelection={{ selectedRowKeys: selected, onChange: keys => setSelected(keys), preserveSelectedRowKeys: false }} locale={{ emptyText: <Empty description={t('ac_empty')} image={Empty.PRESENTED_IMAGE_SIMPLE} /> }} pagination={{ current: page, pageSize: items, total: resource.pagination?.count || 0, showSizeChanger: true, pageSizeOptions: [10, 20, 50, 100], showTotal: total => `${total} ${t('ac_incidents')}` }} onChange={(pagination, _, sorter) => { setPage(pagination.current); setItems(pagination.pageSize); setSelected([]); if (sorter.field) setSort({ sort: sorter.field, order: sorter.order === 'ascend' ? 'asc' : 'desc' }); }} />
    </div>
    {params.get('incident') && <AlertDetail key={params.get('incident')} id={params.get('incident')} onClose={() => setParams({})} canManage={canManage} role={role} onChanged={refresh} />}
  </AdministrationFrame>;
}
