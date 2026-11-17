import { useState } from 'react';
import { Alert, DatePicker, Input, Space, Table, Typography } from 'antd';
import { SearchOutlined } from '@ant-design/icons';
import { useDatabaseResource, useDebouncedValue } from '../useDatabaseResource';
import { dateText } from '../formatters';

export function SourceHistory({ name, revision = 0 }) {
  const [search, setSearch] = useState('');
  const q = useDebouncedValue(search);
  const [dates, setDates] = useState(null);
  const [paging, setPaging] = useState({ page: 1, items: 20 });
  const start = dates?.[0]?.startOf('day').toISOString();
  const end = dates?.[1]?.endOf('day').toISOString();
  const filterKey = `${q}#${start}#${end}#${name}`;
  const [pagingFilter, setPagingFilter] = useState('');
  const page = filterKey === pagingFilter ? paging.page : 1;
  const resource = useDatabaseResource('database-info/sources', { ...paging, page, q, name, start, end }, revision);
  const columns = [
    { title: 'File nguồn', dataIndex: 'fileName', ellipsis: true, width: 300 },
    { title: 'Ngày kiểm tra (agent)', dataIndex: 'dateCheck', width: 190 },
    { title: 'Dòng snapshot đã nhận', dataIndex: 'rows', align: 'right', width: 160 },
    { title: 'Nhận lần đầu', dataIndex: 'firstReceived', render: dateText, width: 175 },
    { title: 'Nhận gần nhất', dataIndex: 'lastReceived', render: dateText, width: 175 },
  ];
  return <>
    <div className="database-toolbar"><Space wrap>
      <Input allowClear prefix={<SearchOutlined />} placeholder="Tìm tên file nguồn…" value={search} onChange={(event) => setSearch(event.target.value)} style={{ width: 280 }} />
      <DatePicker.RangePicker value={dates} onChange={setDates} format="DD/MM/YYYY" placeholder={['Nhận từ ngày', 'Đến ngày']} />
    </Space></div>
    <Typography.Paragraph type="secondary" className="database-caption">Lịch sử này lấy từ tên file nguồn trong snapshot. Backend hiện chưa lưu file CSV/Excel gốc nên không có thao tác tải file, kích thước tệp hoặc trạng thái upload.</Typography.Paragraph>
    {resource.error && <Alert showIcon type="error" message={resource.error} />}
    <Table size="small" rowKey={(row) => JSON.stringify(row._id)} columns={columns} dataSource={resource.data || []} loading={resource.loading} scroll={{ x: 1000 }}
      locale={{ emptyText: resource.error ? 'Không tải được lịch sử nguồn' : 'Chưa ghi nhận file nguồn phù hợp' }}
      pagination={{ current: page, pageSize: paging.items, total: resource.pagination.count || 0, showSizeChanger: true, pageSizeOptions: [10, 20, 50, 100] }}
      onChange={(pagination) => { setPagingFilter(filterKey); setPaging({ page: pagination.current, items: pagination.pageSize }); }} />
  </>;
}
