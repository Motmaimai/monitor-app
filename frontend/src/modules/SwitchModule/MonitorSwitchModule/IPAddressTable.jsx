import { useMemo, useState } from 'react';
import { Input, Table, Typography } from 'antd';
import { SearchOutlined } from '@ant-design/icons';
import useLanguage from '@/locale/useLanguage';
import useInfraResource from '@/components/infra/useInfraResource';
import { DetailToolbar, ResourceError } from '@/components/infra/DetailPrimitives';
import { macText } from '@/components/infra/detailData';

export default function IPAddressTable({ entity = 'switch', selectedItem, oid = '1.3.6.1.2.1.4.22' }) {
  const t = useLanguage();
  const [search, setSearch] = useState('');
  const resource = useInfraResource(`${entity}/snmp/table-view/${selectedItem._id}/${oid}`);
  const rows = useMemo(() => (Array.isArray(resource.data) ? resource.data : []).map((row, index) => ({
    key: `${row[1]}-${row[3]}-${index}`, index: row[1], mac: macText(row[2]), ip: row[3],
  })).filter((row) => `${row.index} ${row.mac} ${row.ip}`.toLowerCase().includes(search.trim().toLowerCase())), [resource.data, search]);
  return <>
    <DetailToolbar title={t('tab_ip_table')} resource={resource} />
    <ResourceError resource={resource} />
    <div className="infra-detail-filters"><Input prefix={<SearchOutlined />} allowClear placeholder={t('detail_search_arp')} value={search} onChange={(event) => setSearch(event.target.value)} /></div>
    <Table size="small" rowKey="key" columns={[
      { title: t('detail_index'), dataIndex: 'index', sorter: (a, b) => Number(a.index) - Number(b.index), width: 120 },
      { title: t('ip_address'), dataIndex: 'ip', sorter: (a, b) => String(a.ip).localeCompare(String(b.ip), undefined, { numeric: true }), render: (value) => <Typography.Text copyable>{value}</Typography.Text> },
      { title: 'MAC', dataIndex: 'mac' },
    ]} dataSource={rows} loading={resource.loading} pagination={{ defaultPageSize: 20, showSizeChanger: true, pageSizeOptions: [10, 20, 50, 100] }} scroll={{ x: 500 }} />
  </>;
}
