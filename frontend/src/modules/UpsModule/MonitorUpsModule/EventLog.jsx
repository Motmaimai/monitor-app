import { useState } from 'react';
import { DatePicker, Input, Table } from 'antd';
import { SearchOutlined } from '@ant-design/icons';
import useLanguage from '@/locale/useLanguage';
import useInfraResource from '@/components/infra/useInfraResource';
import { DetailToolbar, ResourceError } from '@/components/infra/DetailPrimitives';
import { useDebouncedValue } from '@/modules/DatabaseModule/useDatabaseResource';

export default function EventLog({ selectedItem }) {
  const t = useLanguage();
  const [search, setSearch] = useState('');
  const q = useDebouncedValue(search);
  const [dates, setDates] = useState(null);
  const [page, setPage] = useState({ current: 1, size: 20 });
  const [filterKey, setFilterKey] = useState('');
  const key = `${q}#${dates?.map((date) => date?.valueOf()).join('-')}`;
  const current = filterKey === key ? page.current : 1;
  const params = new URLSearchParams({ ups: selectedItem._id, page: current, items: page.size, q });
  if (dates?.[0] && dates?.[1]) { params.set('start', dates[0].startOf('day').toISOString()); params.set('end', dates[1].endOf('day').toISOString()); }
  const resource = useInfraResource(`ups-event-log/list?${params}`);
  return <>
    <DetailToolbar title={t('tab_events')} resource={resource} />
    <div className="infra-detail-filters"><Input prefix={<SearchOutlined />} allowClear placeholder={t('detail_search_events')} value={search} onChange={(event) => setSearch(event.target.value)} /><DatePicker.RangePicker value={dates} onChange={setDates} format="DD/MM/YYYY" /></div>
    <ResourceError resource={resource} />
    <Table size="small" rowKey="_id" loading={resource.loading} dataSource={resource.data || []} columns={[
      { title: t('date'), dataIndex: 'date', width: 130 }, { title: t('time'), dataIndex: 'time', width: 120 },
      { title: t('user'), dataIndex: 'user', width: 150 }, { title: t('detail_event'), dataIndex: 'event' },
    ]} scroll={{ x: 650 }} pagination={{ current, pageSize: page.size, total: resource.pagination?.count || 0, showSizeChanger: true, pageSizeOptions: [10, 20, 50, 100] }} onChange={(pagination) => { setFilterKey(key); setPage({ current: pagination.current, size: pagination.pageSize }); }} />
  </>;
}
