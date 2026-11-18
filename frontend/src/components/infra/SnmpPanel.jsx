import { useMemo, useState } from 'react';
import { Card, Collapse, Empty, Input, Space, Table, Typography } from 'antd';
import useLanguage from '@/locale/useLanguage';
import { formatSizeUnits, timeTicksToHours } from '@/utils/helpers';
import useInfraResource from './useInfraResource';
import { snmpText } from './detailData';
import { DetailToolbar, ResourceError } from './DetailPrimitives';
const EMPTY = [];

function SnmpValue({ mib, entity, deviceId }) {
  const t = useLanguage();
  const resource = useInfraResource(`${entity}/snmp/${mib.type === 'table' ? 'table-view/' : ''}${deviceId}/${mib.oid}`);
  const rows = Array.isArray(resource.data) ? resource.data : EMPTY;
  const columns = useMemo(() => (mib.config || Object.keys(rows[0] || {}).map((key) => ({ title: key, dataIndex: key }))).map((column, index) => ({
    ...column, key: column.key || String(column.dataIndex || index), render: (value) => <span>{snmpText(value)}</span>,
  })), [mib.config, rows]);
  let value = resource.data;
  if (value != null && mib.type === 'timetick') value = timeTicksToHours(value);
  else if (value != null && mib.type === 'memory') value = formatSizeUnits(value);
  else if (value != null) value = snmpText(value);
  return <>
    <DetailToolbar title={mib.description || mib.oid} resource={resource} /><ResourceError resource={resource} />
    {mib.type === 'table' ? <Table size="small" loading={resource.loading} dataSource={rows} columns={columns} rowKey={(row, index) => String(row[1] ?? index)} scroll={{ x: 'max-content' }} pagination={{ defaultPageSize: 20, showSizeChanger: true }} /> :
      <Card size="small" loading={resource.loading}><Typography.Paragraph className="infra-snmp-scalar" copyable={value != null}>{value ?? '—'}</Typography.Paragraph></Card>}
    <Typography.Text type="secondary" style={{ fontSize: 12 }}>OID {mib.oid} · {t('detail_read_only')}</Typography.Text>
  </>;
}

export default function SnmpPanel({ entity, selectedItem }) {
  const t = useLanguage();
  const [search, setSearch] = useState('');
  const [active, setActive] = useState([]);
  const mibs = [...(selectedItem.mib_tree || [])].sort((a, b) => a.order - b.order)
    .filter((mib) => `${mib.description} ${mib.oid}`.toLowerCase().includes(search.toLowerCase()));
  return <>
    <div className="infra-detail-filters"><Input allowClear placeholder={t('detail_search_snmp')} value={search} onChange={(event) => setSearch(event.target.value)} /><Typography.Text type="secondary">{t('detail_expand_snmp')}</Typography.Text></div>
    {mibs.length ? <Collapse activeKey={active} onChange={setActive} destroyInactivePanel items={mibs.map((mib) => {
      const key = `${mib.oid}-${mib.order}`;
      return { key, label: <Space wrap><Typography.Text strong>{mib.description}</Typography.Text><Typography.Text type="secondary">{mib.oid}</Typography.Text></Space>,
        children: active.includes(key) ? <SnmpValue key={key} entity={entity} deviceId={selectedItem._id} mib={mib} /> : null };
    })} /> : <Empty description={t('no_mib_config')} />}
  </>;
}
