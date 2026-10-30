import { useMemo, useState } from 'react';
import { Alert, Button, Card, Segmented, Table, Tag, Typography, theme } from 'antd';
import { ArrowLeftOutlined, TableOutlined } from '@ant-design/icons';
import { useNavigate, useParams } from 'react-router-dom';
import useLanguage from '@/locale/useLanguage';
import { formatDatetime } from '@/utils/helpers';
import { ErrorState, LoadingState, PageHeader, StatCard } from '@/components/infra';
import { useDatabaseTables, useTableHistory } from './api';
import { fmtBytes, fmtDelta, fmtInt, fmtPct, fmtRowsDelta } from './format';
import { TABLES_PATH } from './paths';
import TrendChart from './components/TrendChart';
import FlagTags from './components/FlagTags';
import './style.css';

const { Text } = Typography;
const shortDay = (day) => `${day.slice(8, 10)}/${day.slice(5, 7)}`;

/** Chi tiết một bảng: tăng trưởng, dự báo, lịch sử dung lượng / số dòng theo ngày. */
export default function TableDetailPage() {
  const translate = useLanguage();
  const { token } = theme.useToken();
  const navigate = useNavigate();
  const { name } = useParams();
  const [days, setDays] = useState(90);
  const history = useTableHistory(name, days);
  const { data: tables } = useDatabaseTables();

  const current = useMemo(() => (tables?.tables || []).find((t) => t.name === name) || null, [tables, name]);
  const dropped = (tables?.dropped || []).some((t) => t.name === name);
  const series = history.data?.series || [];

  // Lịch sử theo ngày, mới nhất trước, kèm thay đổi so với ngày trước đó
  const rows = useMemo(
    () =>
      series
        .map((s, i) => ({
          ...s,
          dUsed: i ? s.usedBytes - series[i - 1].usedBytes : null,
          dRows: i ? s.rows - series[i - 1].rows : null,
        }))
        .reverse(),
    [series]
  );
  const decreases = rows.filter((r) => r.dRows < 0).length;

  if (history.loading && !history.data) return <LoadingState rows={10} />;
  if (history.error && !history.data) return <ErrorState message={history.error} onRetry={history.load} />;

  const last = series[series.length - 1];
  const perDay = current?.avgDaily ?? null;

  return (
    <div className="db-page">
      <PageHeader
        icon={<TableOutlined />}
        title={<span className="db-tname" style={{ fontSize: 18 }}>{name}</span>}
        subtitle={
          <Text type="secondary" style={{ fontSize: 12 }}>
            {history.data?.firstSeen ? `${translate('first_seen')} ${formatDatetime(history.data.firstSeen)}` : ''}
            {last ? ` · ${translate('latest_snapshot')} ${formatDatetime(last.at)}` : ''}
          </Text>
        }
        extra={
          <Button icon={<ArrowLeftOutlined />} onClick={() => navigate(TABLES_PATH)}>
            {translate('db_tables')}
          </Button>
        }
      >
        {current?.flags?.length > 0 && (
          <div style={{ marginTop: 6 }}>
            <FlagTags flags={current.flags} />
          </div>
        )}
      </PageHeader>

      {!series.length ? (
        <Alert type="info" showIcon message={translate('db_table_no_history')} />
      ) : (
        <div className="infra-stack">
          {dropped && <Alert type="error" showIcon message={translate('db_flag_dropped_hint')} />}

          <div className="infra-stat-grid">
            <StatCard
              label={translate('db_used')}
              value={fmtBytes(current?.usedBytes ?? last.usedBytes)}
              hint={`${translate('db_allocated')} ${fmtBytes(current?.totalBytes ?? last.totalBytes)}${current ? ` · ${fmtPct(current.share)} DB` : ''}`}
            />
            <StatCard
              label={translate('rows')}
              value={fmtInt(current?.rows ?? last.rows)}
              hint={current?.avgRowBytes ? `${translate('avg_row_size')} ${fmtBytes(current.avgRowBytes)}` : null}
            />
            <StatCard label="24h" value={fmtDelta(current?.d1)} hint={current ? `${fmtRowsDelta(current.rowsD1)} ${translate('rows_lower')}` : null} />
            <StatCard label={translate('days_7')} value={fmtDelta(current?.d7)} hint={current ? `${fmtRowsDelta(current.rowsD7)} ${translate('rows_lower')}` : null} />
            <StatCard label={translate('days_30')} value={fmtDelta(current?.d30)} hint={perDay != null ? `${fmtDelta(perDay)} / ${translate('day_lower')}` : null} />
            <StatCard
              label={translate('forecast_90_days')}
              value={perDay != null && current ? fmtBytes(current.usedBytes + perDay * 90) : '—'}
              hint={translate('based_on_30_days')}
            />
          </div>

          <Card
            size="small"
            className="infra-section"
            title={translate('history')}
            extra={
              <Segmented
                size="small"
                value={days}
                onChange={setDays}
                options={[30, 90, 180, 365].map((d) => ({ value: d, label: `${d} ${translate('days_lower')}` }))}
              />
            }
          >
            <div className="db-grid-2">
              <div>
                <Text type="secondary" style={{ fontSize: 12 }}>
                  {translate('db_used')}
                </Text>
                <TrendChart height={170} format={fmtBytes} points={series.map((s) => ({ label: shortDay(s.day), value: s.usedBytes }))} />
              </div>
              <div>
                <Text type="secondary" style={{ fontSize: 12 }}>
                  {translate('rows')}
                </Text>
                <TrendChart
                  height={170}
                  color="#13a8a8"
                  format={fmtInt}
                  points={series.map((s) => ({ label: shortDay(s.day), value: s.rows }))}
                />
              </div>
            </div>
            <Text type="secondary" style={{ fontSize: 12, display: 'block', marginTop: 10 }}>
              {translate('daily_change')}
            </Text>
            <TrendChart
              mode="bars"
              height={90}
              format={fmtDelta}
              points={series.map((s, i) => ({
                label: shortDay(s.day),
                value: i ? s.usedBytes - series[i - 1].usedBytes : null,
                extra: i ? <span>{fmtRowsDelta(s.rows - series[i - 1].rows)} {translate('rows_lower')}</span> : null,
              }))}
            />
          </Card>

          <Card
            size="small"
            className="infra-section"
            title={translate('daily_snapshots')}
            extra={
              decreases > 0 ? (
                <Tag color="red">
                  {decreases} {translate('days_with_row_decrease')}
                </Tag>
              ) : null
            }
          >
            <Table
              className="infra-table"
              size="small"
              rowKey="day"
              dataSource={rows}
              pagination={{ pageSize: 15, size: 'small', showSizeChanger: false }}
              rowClassName={(r) => (r.dRows < 0 ? 'db-row-decrease' : '')}
              columns={[
                { title: translate('date'), dataIndex: 'day', render: (d, r) => <span title={r.file}>{d}</span> },
                { title: translate('db_used'), dataIndex: 'usedBytes', align: 'right', render: (v) => <span className="db-pos">{fmtBytes(v)}</span> },
                {
                  title: translate('change'),
                  dataIndex: 'dUsed',
                  align: 'right',
                  render: (v) => (
                    <span className="db-pos" style={{ color: v < 0 ? token.colorError : undefined }}>
                      {fmtDelta(v)}
                    </span>
                  ),
                },
                { title: translate('rows'), dataIndex: 'rows', align: 'right', render: (v) => <span className="db-pos">{fmtInt(v)}</span> },
                {
                  title: `${translate('rows')} ±`,
                  dataIndex: 'dRows',
                  align: 'right',
                  render: (v) =>
                    v < 0 ? (
                      <Tag color="red" style={{ marginInlineEnd: 0 }}>
                        {fmtRowsDelta(v)}
                      </Tag>
                    ) : (
                      <span className="db-pos">{fmtRowsDelta(v)}</span>
                    ),
                },
                { title: translate('db_allocated'), dataIndex: 'totalBytes', align: 'right', render: (v) => <span className="db-pos">{fmtBytes(v)}</span> },
              ]}
            />
          </Card>
        </div>
      )}
    </div>
  );
}
