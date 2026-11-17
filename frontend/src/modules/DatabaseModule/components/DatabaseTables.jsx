import { useState } from 'react';
import { Alert, Button, Checkbox, Dropdown, Input, Popover, Select, Space, Table, Tag, Typography } from 'antd';
import { EllipsisOutlined, ReloadOutlined, SearchOutlined, SettingOutlined } from '@ant-design/icons';
import { dateText, sizeText, numberText } from '../formatters';
import { useDatabaseResource, useDebouncedValue } from '../useDatabaseResource';

export function SyncTag({ updated }) {
  const valid = updated && Number.isFinite(new Date(updated).getTime());
  return <Tag color={valid && Date.now() - new Date(updated).getTime() <= 86400000 ? 'success' : 'default'}>
    {valid ? (Date.now() - new Date(updated).getTime() <= 86400000 ? 'Đã nhận trong 24h' : 'Chưa có dữ liệu mới') : 'Chưa rõ thời điểm'}
  </Tag>;
}

export function DatabaseCatalog({ revision, onRefresh, onSelect }) {
  const [search, setSearch] = useState('');
  const q = useDebouncedValue(search);
  const [status, setStatus] = useState('all');
  const [paging, setPaging] = useState({ page: 1, items: 20, sortBy: 'updated', order: 'desc' });
  const [hidden, setHidden] = useState(() => {
    try { const value = JSON.parse(localStorage.getItem('database-catalog-hidden') || '[]'); return Array.isArray(value) ? value : []; }
    catch { return []; }
  });
  // A changed search is a new result set; its page is independent of previous filters.
  const [pagingFilter, setPagingFilter] = useState('');
  const filterKey = `${q}#${status}`;
  const currentPage = pagingFilter === filterKey ? paging.page : 1;
  const resource = useDatabaseResource('database-info/list', { ...paging, page: currentPage, q, status }, revision);
  const columns = [
    { title: 'Tên bảng', dataIndex: 'tableName', key: 'tableName', sorter: true, width: 260,
      render: (name, row) => name ? <Button className="database-name" type="link" onClick={() => onSelect(row)}>{name}</Button> : <Typography.Text type="secondary">Thiếu tên bảng</Typography.Text> },
    { title: 'Số dòng', dataIndex: 'numberRow', key: 'numberRow', sorter: true, align: 'right', render: numberText },
    { title: 'Đã cấp phát', dataIndex: 'totalSpace', key: 'totalSpace', sorter: true, align: 'right', render: sizeText },
    { title: 'Đã sử dụng', dataIndex: 'usedSpace', key: 'usedSpace', sorter: true, align: 'right', render: sizeText },
    { title: 'Đồng bộ', dataIndex: 'updated', key: 'sync', render: (updated) => <SyncTag updated={updated} /> },
    { title: 'Lần nhận gần nhất', dataIndex: 'updated', key: 'updated', sorter: true, render: dateText },
    { title: '', key: 'action', width: 48, fixed: 'right', render: (_, row) => <Dropdown trigger={['click']} menu={{ items: [
      { key: 'detail', label: 'Thông tin & lịch sử' },
    ], onClick: () => onSelect(row) }}><Button aria-label={`Thao tác ${row.tableName}`} icon={<EllipsisOutlined />} type="text" /></Dropdown> },
  ].map((column) => ({ ...column, sortOrder: column.key === paging.sortBy ? (paging.order === 'asc' ? 'ascend' : 'descend') : null }));
  const toggleColumns = (values) => {
    const next = columns.filter((column) => !['action', 'tableName'].includes(column.key) && !values.includes(column.key)).map((column) => column.key);
    setHidden(next);
    try { localStorage.setItem('database-catalog-hidden', JSON.stringify(next)); } catch { /* Storage may be disabled. */ }
  };
  return <>
    <div className="database-toolbar">
      <Space wrap>
        <Input prefix={<SearchOutlined />} value={search} allowClear placeholder="Tìm tên bảng…" onChange={(event) => setSearch(event.target.value)} style={{ width: 280 }} />
        <Select aria-label="Trạng thái đồng bộ" value={status} onChange={setStatus} style={{ width: 210 }} options={[
          { value: 'all', label: 'Tất cả trạng thái đồng bộ' }, { value: 'recent', label: 'Đã nhận trong 24h' }, { value: 'stale', label: 'Chưa có dữ liệu mới' },
        ]} />
      </Space>
      <Space>
        <Popover trigger="click" title="Cột hiển thị" content={<Checkbox.Group value={columns.filter((column) => !hidden.includes(column.key)).map((column) => column.key)} onChange={toggleColumns}>
          <div className="database-column-options">{columns.filter((column) => !['action', 'tableName'].includes(column.key)).map((column) => <Checkbox key={column.key} value={column.key}>{column.title}</Checkbox>)}</div>
        </Checkbox.Group>}><Button icon={<SettingOutlined />}>Cột</Button></Popover>
        <Button icon={<ReloadOutlined />} onClick={onRefresh} loading={resource.loading}>Làm mới</Button>
      </Space>
    </div>
    {resource.error && <Alert type="error" showIcon message={resource.error} style={{ marginBottom: 12 }} />}
    <Table size="small" rowKey="_id" loading={resource.loading} dataSource={resource.data || []} columns={columns.filter((column) => !hidden.includes(column.key))}
      scroll={{ x: 1050 }} locale={{ emptyText: resource.error ? 'Không thể hiển thị dữ liệu' : 'Không có bảng phù hợp' }}
      pagination={{ current: currentPage, pageSize: paging.items, total: resource.pagination.count || 0, showSizeChanger: true, pageSizeOptions: [10, 20, 50, 100], showTotal: (total) => `${total.toLocaleString('vi-VN')} bảng` }}
      onChange={(page, _, sorter, extra) => { setPagingFilter(filterKey); setPaging({ page: extra.action === 'sort' ? 1 : page.current, items: page.pageSize,
        sortBy: sorter.order ? sorter.field : 'updated', order: sorter.order === 'ascend' ? 'asc' : 'desc' }); }} />
    <Typography.Paragraph type="secondary" className="database-caption">Trạng thái đồng bộ dựa trên thời điểm backend nhận snapshot, không phải trạng thái kết nối trực tiếp tới database.</Typography.Paragraph>
  </>;
}
