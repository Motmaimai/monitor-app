import { useMemo, useState } from 'react';
import { Alert, Button, Card, Segmented, Space, Typography } from 'antd';
import { DatabaseOutlined, ReloadOutlined, TableOutlined } from '@ant-design/icons';
import { Link } from 'react-router-dom';
import useLanguage from '@/locale/useLanguage';
import { formatDatetime } from '@/utils/helpers';
import { ErrorState, LoadingState, PageHeader, StatCard } from '@/components/infra';
import { useDatabaseOverview, useDatabaseTables } from './api';
import { fmtBytes, fmtDelta, fmtInt, fmtPct } from './format';
import { TABLES_PATH } from './paths';
import TrendChart from './components/TrendChart';
import TableRank, { PeriodSwitch } from './components/TableRank';
import Anomalies from './components/Anomalies';
import ServerDiskRunway from './components/ServerDiskRunway';
import './style.css';

const { Text } = Typography;
const STALE_HOURS = 36; // agent đọc file tracking_tables 1 lần/ngày

const shortDay = (day) => `${day.slice(8, 10)}/${day.slice(5, 7)}`;

/** Tổng quan dung lượng database: xu hướng, tăng trưởng, bảng lớn nhất, cảnh báo dữ liệu, ổ đĩa server. */
export default function DatabaseModule() {
  const translate = useLanguage();
  const [days, setDays] = useState(90);
  const [period, setPeriod] = useState('d1');
  const tablesQ = useDatabaseTables();
  const overviewQ = useDatabaseOverview(days);
  const t = tablesQ.data;
  const series = overviewQ.data?.series || [];

  const kpi = useMemo(() => {
    if (!t?.tables?.length) return null;
    const sum = (k) => t.tables.reduce((a, x) => a + (x[k] || 0), 0);
    const used = sum('usedBytes');
    const total = sum('totalBytes');
    const d30 = t.tables.some((x) => x.d30 != null) ? sum('d30') : null;
    const days30 = t.compare.d30 ? Math.max(1, (new Date(t.snapshot.at) - new Date(t.compare.d30)) / 86400e3) : null;
    const perDay = d30 != null && days30 ? d30 / days30 : null;
    return {
      used,
      total,
      rows: sum('rows'),
      count: t.tables.length,
      d1: t.tables.some((x) => x.d1 != null) ? sum('d1') : null,
      d7: t.tables.some((x) => x.d7 != null) ? sum('d7') : null,
      perDay,
      forecast90: perDay != null ? used + perDay * 90 : null,
    };
  }, [t]);

  const growth = useMemo(
    () =>
      (t?.tables || [])
        .filter((x) => x[period] != null && x[period] > 0)
        .sort((a, b) => b[period] - a[period])
        .slice(0, 10)
        .map((x) => ({
          name: x.name,
          value: x[period],
          label: fmtDelta(x[period]),
          sub: `${fmtBytes(x.usedBytes)} · ${fmtPct(x[period] / Math.max(1, x.usedBytes - x[period]))}`,
        })),
    [t, period]
  );

  const largest = useMemo(() => (t?.tables || []).slice(0, 10), [t]);
  const top10Share = largest.reduce((a, x) => a + x.share, 0);

  if (tablesQ.loading && !t) return <LoadingState rows={10} />;
  if (tablesQ.error && !t) return <ErrorState message={tablesQ.error} onRetry={tablesQ.reload} />;

  const snapAt = t?.snapshot?.at;
  const stale = snapAt && (Date.now() - new Date(snapAt).getTime()) / 3600e3 > STALE_HOURS;
  const reload = () => {
    tablesQ.reload();
    overviewQ.load();
  };

  return (
    <div className="db-page">
      <PageHeader
        icon={<DatabaseOutlined />}
        title={translate('db_capacity')}
        subtitle={
          snapAt ? (
            <Text type="secondary" style={{ fontSize: 12 }}>
              {translate('latest_snapshot')}: {t.snapshot.file} · {formatDatetime(snapAt)}
            </Text>
          ) : null
        }
        extra={
          <>
            <Link to={TABLES_PATH}>
              <Button icon={<TableOutlined />}>{translate('db_tables')}</Button>
            </Link>
            <Button icon={<ReloadOutlined />} onClick={reload} aria-label={translate('refresh')} />
          </>
        }
      />

      {!t?.snapshot || !kpi ? (
        <Alert type="info" showIcon message={translate('db_no_snapshot')} />
      ) : (
        <div className="infra-stack">
          {stale && <Alert type="warning" showIcon message={`${translate('db_snapshot_stale')} ${formatDatetime(snapAt)}`} />}

          <div className="infra-stat-grid">
            <StatCard
              label={translate('db_used')}
              value={fmtBytes(kpi.used)}
              hint={`${translate('db_allocated')} ${fmtBytes(kpi.total)} · ${fmtPct(kpi.total ? kpi.used / kpi.total : null, 0)}`}
            />
            <StatCard label={translate('db_table_count')} value={fmtInt(kpi.count)} hint={`${fmtInt(kpi.rows)} ${translate('rows_lower')}`} />
            <StatCard label={translate('growth_24h')} value={fmtDelta(kpi.d1)} hint={kpi.d7 != null ? `${translate('days_7')}: ${fmtDelta(kpi.d7)}` : null} />
            <StatCard label={translate('avg_daily_growth')} value={fmtDelta(kpi.perDay)} hint={translate('based_on_30_days')} />
            <StatCard
              label={translate('forecast_90_days')}
              value={fmtBytes(kpi.forecast90)}
              hint={kpi.forecast90 != null ? fmtDelta(kpi.forecast90 - kpi.used) : null}
            />
          </div>

          <Card
            size="small"
            className="infra-section"
            title={translate('db_size_trend')}
            extra={
              <Segmented
                size="small"
                value={days}
                onChange={setDays}
                options={[30, 90, 180, 365].map((d) => ({ value: d, label: `${d} ${translate('days_lower')}` }))}
              />
            }
          >
            {overviewQ.loading && !series.length ? (
              <LoadingState rows={4} />
            ) : (
              <div className="infra-stack" style={{ gap: 4 }}>
                <TrendChart
                  height={190}
                  format={fmtBytes}
                  points={series.map((s) => ({
                    label: shortDay(s.day),
                    value: s.usedBytes,
                    extra: <span>{fmtInt(s.tables)} {translate('tables_lower')}</span>,
                  }))}
                />
                <Text type="secondary" style={{ fontSize: 12 }}>
                  {translate('daily_change')}
                </Text>
                <TrendChart
                  mode="bars"
                  height={90}
                  format={fmtDelta}
                  points={series.map((s, i) => ({
                    label: shortDay(s.day),
                    value: i ? s.usedBytes - series[i - 1].usedBytes : null,
                  }))}
                />
              </div>
            )}
          </Card>

          <div className="db-grid-3">
            <TableRank
              title={translate('fastest_growing')}
              extra={<PeriodSwitch value={period} onChange={setPeriod} />}
              items={growth}
              emptyText={translate('no_growth')}
            />
            <TableRank
              title={translate('largest_tables')}
              items={largest.map((x) => ({
                name: x.name,
                value: x.usedBytes,
                label: fmtBytes(x.usedBytes),
                sub: `${fmtPct(x.share)} · ${fmtInt(x.rows)} ${translate('rows_lower')}`,
              }))}
              footer={`${translate('top10_share')} ${fmtPct(top10Share)}`}
            />
            <Anomalies tables={t.tables} dropped={t.dropped} />
          </div>

          <ServerDiskRunway />
        </div>
      )}
    </div>
  );
}
