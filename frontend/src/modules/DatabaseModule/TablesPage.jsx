import { useMemo, useState } from 'react';
import { Button, Card, Input, Segmented, Space, Table, Typography, theme } from 'antd';
import { FileExcelOutlined, ReloadOutlined, SearchOutlined, TableOutlined } from '@ant-design/icons';
import { Link } from 'react-router-dom';
import { Excel } from 'antd-table-saveas-excel';
import useLanguage from '@/locale/useLanguage';
import { formatDatetime } from '@/utils/helpers';
import { ErrorState, LoadingState, PageHeader } from '@/components/infra';
import { useDatabaseTables } from './api';
import { FLAG_ORDER, FLAGS, fmtBytes, fmtDelta, fmtInt, fmtPct, fmtRowsDelta } from './format';
import { tablePath } from './paths';
import Sparkline from './components/Sparkline';
import FlagTags from './components/FlagTags';
import './style.css';

const { Text } = Typography;

const numSorter = (k) => (a, b) => (a[k] ?? -Infinity) - (b[k] ?? -Infinity);

/** Danh mục bảng: thay cho Database info + Table history cũ. */
export default function TablesPage() {
  const translate = useLanguage();
  const { token } = theme.useToken();
  const { data, loading, error, reload } = useDatabaseTables();
  const [q, setQ] = useState('');
  const [filter, setFilter] = useState('all');

  const tables = data?.tables || [];
  const maxShare = Math.max(0.0001, ...tables.map((t) => t.share));
  const counts = useMemo(() => {
    const c = { alerts: 0 };
    FLAG_ORDER.forEach((f) => {
      c[f] = tables.filter((t) => t.flags.includes(f)).length;
    });
    c.alerts = tables.filter((t) => t.flags.some((f) => FLAGS[f].level !== 'info')).length;
    return c;
  }, [tables]);

  const rows = useMemo(() => {
    const query = q.trim().toLowerCase();
    return tables
      .filter((t) => !query || t.name.toLowerCase().includes(query))
      .filter((t) =>
        filter === 'all'
          ? true
          : filter === 'alerts'
          ? t.flags.some((f) => FLAGS[f].level !== 'info')
          : t.flags.includes(filter)
      );
  }, [tables, q, filter]);

  const deltaCell = (v) => (
    <span className="db-pos" style={{ color: v > 0 ? token.colorText : v < 0 ? token.colorError : token.colorTextTertiary }}>
      {fmtDelta(v)}
    </span>
  );

  const columns = [
    {
      title: translate('table_name'),
      dataIndex: 'name',
      fixed: 'left',
      sorter: (a, b) => a.name.localeCompare(b.name),
      render: (name, t) => (
        <span>
          <Link to={tablePath(name)} className="db-tname">
            {name}
          </Link>
          <FlagTags flags={t.flags} />
        </span>
      ),
    },
    {
      title: translate('db_used'),
      dataIndex: 'usedBytes',
      align: 'right',
      sorter: numSorter('usedBytes'),
      defaultSortOrder: 'descend',
      render: (v, t) => (
        <span className="db-share" style={{ justifyContent: 'flex-end' }}>
          <span className="db-pos">{fmtBytes(v)}</span>
          <span className="db-share-bar" style={{ background: token.colorFillTertiary }} title={fmtPct(t.share)}>
            <span style={{ width: `${(t.share / maxShare) * 100}%`, background: token.colorPrimary }} />
          </span>
        </span>
      ),
    },
    { title: '%', dataIndex: 'share', align: 'right', width: 70, sorter: numSorter('share'), render: (v) => <span className="db-pos">{fmtPct(v)}</span> },
    { title: translate('rows'), dataIndex: 'rows', align: 'right', sorter: numSorter('rows'), render: (v) => <span className="db-pos">{fmtInt(v)}</span> },
    { title: '24h', dataIndex: 'd1', align: 'right', sorter: numSorter('d1'), render: deltaCell },
    { title: translate('days_7'), dataIndex: 'd7', align: 'right', sorter: numSorter('d7'), render: deltaCell },
    { title: translate('days_30'), dataIndex: 'd30', align: 'right', sorter: numSorter('d30'), render: deltaCell },
    {
      title: `${translate('rows')} 24h`,
      dataIndex: 'rowsD1',
      align: 'right',
      sorter: numSorter('rowsD1'),
      render: (v) => (
        <span className="db-pos" style={{ color: v < 0 ? token.colorError : undefined }}>
          {fmtRowsDelta(v)}
        </span>
      ),
    },
    { title: translate('trend_30_days'), dataIndex: 'spark', width: 110, render: (v) => <Sparkline values={v} /> },
    {
      title: translate('avg_row_size'),
      dataIndex: 'avgRowBytes',
      align: 'right',
      sorter: numSorter('avgRowBytes'),
      render: (v) => <span className="db-pos">{v == null ? '—' : fmtBytes(v)}</span>,
    },
    {
      title: translate('db_unused'),
      key: 'unused',
      align: 'right',
      sorter: (a, b) => a.totalBytes - a.usedBytes - (b.totalBytes - b.usedBytes),
      render: (_, t) => <span className="db-pos">{fmtBytes(Math.max(0, t.totalBytes - t.usedBytes))}</span>,
    },
  ];

  const exportExcel = () => {
    new Excel()
      .addSheet('tables')
      .addColumns([
        { title: translate('table_name'), dataIndex: 'name' },
        { title: 'Used (MB)', dataIndex: 'usedMB' },
        { title: 'Allocated (MB)', dataIndex: 'totalMB' },
        { title: 'Rows', dataIndex: 'rows' },
        { title: 'Share (%)', dataIndex: 'sharePct' },
        { title: '24h (MB)', dataIndex: 'd1MB' },
        { title: '7d (MB)', dataIndex: 'd7MB' },
        { title: '30d (MB)', dataIndex: 'd30MB' },
        { title: 'Rows 24h', dataIndex: 'rowsD1' },
        { title: 'Flags', dataIndex: 'flagsText' },
      ])
      .addDataSource(
        rows.map((t) => {
          const mb = (v) => (v == null ? '' : Math.round((v / 1048576) * 100) / 100);
          return {
            name: t.name,
            usedMB: mb(t.usedBytes),
            totalMB: mb(t.totalBytes),
            rows: t.rows,
            sharePct: Math.round(t.share * 10000) / 100,
            d1MB: mb(t.d1),
            d7MB: mb(t.d7),
            d30MB: mb(t.d30),
            rowsD1: t.rowsD1 ?? '',
            flagsText: t.flags.map((f) => translate(FLAGS[f].label)).join(', '),
          };
        })
      )
      .saveAs(`database-tables-${(data?.snapshot?.file || '').replace(/\.csv$/, '')}.xlsx`);
  };

  if (loading && !data) return <LoadingState rows={10} />;
  if (error && !data) return <ErrorState message={error} onRetry={reload} />;

  const options = [
    { value: 'all', label: `${translate('all')} (${tables.length})` },
    { value: 'alerts', label: `${translate('has_alerts')} (${counts.alerts})` },
    ...FLAG_ORDER.filter((f) => counts[f]).map((f) => ({ value: f, label: `${translate(FLAGS[f].label)} (${counts[f]})` })),
  ];

  return (
    <div className="db-page">
      <PageHeader
        icon={<TableOutlined />}
        title={translate('db_tables')}
        subtitle={
          data?.snapshot ? (
            <Text type="secondary" style={{ fontSize: 12 }}>
              {translate('latest_snapshot')}: {data.snapshot.file} · {formatDatetime(data.snapshot.at)}
            </Text>
          ) : null
        }
        extra={
          <>
            <Button icon={<FileExcelOutlined />} onClick={exportExcel} disabled={!rows.length}>
              {translate('export_excel')}
            </Button>
            <Button icon={<ReloadOutlined />} onClick={reload} aria-label={translate('refresh')} />
          </>
        }
      />
      <Card size="small" className="infra-section">
        <div className="infra-toolbar">
          <Space wrap size={8}>
            <Input
              allowClear
              size="small"
              prefix={<SearchOutlined />}
              placeholder={translate('search_table')}
              value={q}
              onChange={(e) => setQ(e.target.value)}
              style={{ width: 240 }}
            />
            <Segmented size="small" value={filter} onChange={setFilter} options={options} />
          </Space>
          <Text type="secondary" style={{ fontSize: 12 }}>
            {rows.length} / {tables.length}
          </Text>
        </div>
        <Table
          className="infra-table"
          size="small"
          rowKey="name"
          columns={columns}
          dataSource={rows}
          scroll={{ x: 'max-content' }}
          pagination={{ pageSize: 50, size: 'small', showSizeChanger: true, pageSizeOptions: [50, 100, 200] }}
        />
      </Card>
    </div>
  );
}
