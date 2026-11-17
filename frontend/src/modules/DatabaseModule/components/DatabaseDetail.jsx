import { useState } from 'react';
import { Alert, Button, DatePicker, Descriptions, Input, Space, Table, Tabs, Typography } from 'antd';
import { DownloadOutlined, ReloadOutlined } from '@ant-design/icons';
import useLanguage from '@/locale/useLanguage';
import { useDatabaseResource, useDebouncedValue } from '../useDatabaseResource';
import { exportHistoryPage, historyExcelColumns } from '../tableHistoryExcel';
import { SyncTag } from './DatabaseTables';
import { dateText, numberText, sizeText } from '../formatters';
import { SourceHistory } from './SourceHistory';

export function DatabaseDetail({ name, onRefresh }) {
  const translate = useLanguage();
  const [revision, setRevision] = useState(0);
  const [tab, setTab] = useState('overview');
  const [search, setSearch] = useState('');
  const q = useDebouncedValue(search);
  const [dates, setDates] = useState(null);
  const [paging, setPaging] = useState({ page: 1, items: 20, sortBy: 'created', order: 'desc' });
  const [pagingFilter, setPagingFilter] = useState('');
  const start = dates?.[0]?.startOf('day').toISOString();
  const end = dates?.[1]?.endOf('day').toISOString();
  const key = `${q}#${start}#${end}`;
  const page = key === pagingFilter ? paging.page : 1;
  const latest = useDatabaseResource('database-info/list', { name, items: 1 }, revision);
  const records = useDatabaseResource(tab === 'data' ? 'table-history/list' : null, { ...paging, page, name, q, start, end }, revision);
  const snapshot = latest.data?.[0];
  const columns = [
    { title: 'Nhận tại backend', dataIndex: 'created', sorter: true, render: dateText, width: 180 },
    { title: 'Ngày kiểm tra (agent)', dataIndex: 'dateCheck', width: 185 },
    { title: 'File nguồn', dataIndex: 'fileCheck', ellipsis: true, width: 230 },
    { title: 'Số dòng', dataIndex: 'numberRow', sorter: true, align: 'right', render: numberText },
    { title: 'Đã cấp phát', dataIndex: 'totalSpace', sorter: true, align: 'right', render: sizeText },
    { title: 'Đã sử dụng', dataIndex: 'usedSpace', sorter: true, align: 'right', render: sizeText },
  ].map((column) => ({ ...column, key: column.dataIndex, sortOrder: column.dataIndex === paging.sortBy ? (paging.order === 'asc' ? 'ascend' : 'descend') : null }));

  return <div className="database-detail">
    <div className="database-toolbar"><Space wrap><Typography.Text strong>{name}</Typography.Text><Typography.Text type="secondary">Lịch sử snapshot bảng</Typography.Text></Space>
      <Button icon={<ReloadOutlined />} loading={latest.loading || records.loading} onClick={() => { setRevision((value) => value + 1); onRefresh?.(); }}>Làm mới</Button></div>
    <Tabs activeKey={tab} onChange={setTab} items={[
      { key: 'overview', label: 'Tổng quan', children: <>
        {latest.error && <Alert showIcon type="error" message={latest.error} />}
        <Descriptions bordered size="small" column={{ xs: 1, sm: 1, md: 2 }} items={[
          { key: 'name', label: 'Tên bảng', children: name },
          { key: 'state', label: 'Dữ liệu snapshot', children: latest.loading ? 'Đang tải…' : snapshot ? <SyncTag updated={snapshot.updated} /> : 'Chưa có dữ liệu' },
          { key: 'rows', label: 'Số dòng', children: numberText(snapshot?.numberRow) },
          { key: 'total', label: 'Dung lượng cấp phát', children: sizeText(snapshot?.totalSpace) },
          { key: 'used', label: 'Dung lượng sử dụng', children: sizeText(snapshot?.usedSpace) },
          { key: 'receive', label: 'Nhận gần nhất', children: dateText(snapshot?.updated) },
          { key: 'check', label: 'Ngày kiểm tra (agent)', children: snapshot?.dateCheck || '—' },
          { key: 'file', label: 'File nguồn gần nhất', children: snapshot?.fileCheck || '—' },
        ]} />
        <Typography.Paragraph type="secondary" className="database-caption">Snapshot hiện tại không chứa tên database, host, loại DB hay kết quả kiểm tra kết nối. Dung lượng gốc lưu theo KB; giao diện quy đổi khi hiển thị.</Typography.Paragraph>
      </> },
      { key: 'data', label: 'Dữ liệu & xuất Excel', children: <>
        <div className="database-toolbar"><Space wrap>
          <Input allowClear placeholder="Tìm tên file nguồn…" value={search} onChange={(event) => setSearch(event.target.value)} style={{ width: 250 }} />
          <DatePicker.RangePicker value={dates} onChange={setDates} format="DD/MM/YYYY" />
        </Space><Button icon={<DownloadOutlined />} disabled={records.loading || !records.data?.length}
          onClick={() => exportHistoryPage(historyExcelColumns(translate, records.data), records.data)}>Xuất trang hiện tại</Button></div>
        {records.error && <Alert showIcon type="error" message={records.error} />}
        <Table size="small" rowKey="_id" loading={records.loading} dataSource={records.data || []} columns={columns} scroll={{ x: 1000 }}
          pagination={{ current: page, pageSize: paging.items, total: records.pagination.count || 0, showSizeChanger: true, pageSizeOptions: [10, 20, 50, 100] }}
          locale={{ emptyText: records.error ? 'Không tải được dữ liệu' : 'Chưa có snapshot phù hợp' }}
          onChange={(pagination, _, sorter, extra) => { setPagingFilter(key); setPaging({ page: extra.action === 'sort' ? 1 : pagination.current, items: pagination.pageSize,
            sortBy: sorter.order ? sorter.field : 'created', order: sorter.order === 'ascend' ? 'asc' : 'desc' }); }} />
        <Typography.Paragraph type="secondary" className="database-caption">Excel giữ nguyên sheet, các cột và định dạng của chức năng xuất hiện có. Chỉ xuất các dòng trong trang đang hiển thị; file được tải về máy, chưa lưu thành archive trên server.</Typography.Paragraph>
      </> },
      { key: 'sources', label: 'Lịch sử nguồn', children: tab === 'sources' ? <SourceHistory name={name} revision={revision} /> : null },
    ]} />
  </div>;
}
