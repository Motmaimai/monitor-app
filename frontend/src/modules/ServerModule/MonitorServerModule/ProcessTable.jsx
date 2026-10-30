import { useCallback, useEffect, useMemo, useState } from 'react';
import { Button, Card, DatePicker, Segmented, Select, Space, Table, Tooltip, Typography, message, theme } from 'antd';
import { ArrowDownOutlined, ArrowUpOutlined, FileExcelOutlined, ReloadOutlined } from '@ant-design/icons';
import { Excel } from 'antd-table-saveas-excel';
import useLanguage from '@/locale/useLanguage';
import { request } from '@/request';
import { formatDatetime, formatSizeUnits } from '@/utils/helpers';
import { diskPercent, formatRate, isLocalDisk, memPercent } from '@/utils/serverHealth';
import { Meter } from '@/modules/OverviewModule/components/TopServers';
import { EmptyState, LoadingState, StatCard } from '@/components/infra';
import LineChart, { Legend } from '@/components/infra/charts/LineChart';
import SnapshotDetail from '@/components/infra/SnapshotDetail';

const { Text } = Typography;
const { RangePicker } = DatePicker;
const DAY = 86400e3;
const RANGES = { '1d': 1, '7d': 7, '30d': 30 };
const DISK_COLORS = ['#1677ff', '#13a8a8', '#722ed1', '#eb2f96', '#fa8c16', '#52c41a'];
const isNum = (v) => typeof v === 'number' && !Number.isNaN(v);
const pad = (n) => String(n).padStart(2, '0');

/** Khoảng thời gian đang chọn -> { from, to, bucket } (gom theo giờ nếu <= 3 ngày) */
function resolveRange(range, custom) {
  const to = range === 'custom' && custom ? custom[1].endOf('day').valueOf() : Date.now();
  const from = range === 'custom' && custom ? custom[0].startOf('day').valueOf() : to - RANGES[range] * DAY;
  return { from, to, bucket: to - from <= 3 * DAY ? 'hour' : 'day' };
}

/** Nhãn trục X từ khoá bucket của API report: "29/10 11h" hoặc "29/10" */
const bucketLabel = (key) => {
  const d = `${key.slice(8, 10)}/${key.slice(5, 7)}`;
  return key.length > 10 ? `${d} ${key.slice(11, 13)}h` : d;
};

function DeltaTag({ bytes }) {
  const { token } = theme.useToken();
  if (bytes == null) return null;
  if (Math.abs(bytes) < 1024 * 1024) return <span style={{ color: token.colorTextQuaternary }}>±0</span>;
  const up = bytes > 0;
  return (
    <span className="pt-delta" style={{ color: up ? token.colorWarning : token.colorSuccess }}>
      {up ? <ArrowUpOutlined /> : <ArrowDownOutlined />} {formatSizeUnits(Math.abs(bytes))}
    </span>
  );
}

/**
 * Giám sát tài nguyên server (tab "Giám sát"): xu hướng CPU/RAM/ổ đĩa theo khoảng thời gian
 * (server-process/report) và bảng snapshot theo giờ (server-process/list).
 */
export default function ProcessTable({ selectedItem }) {
  const translate = useLanguage();
  const { token } = theme.useToken();
  const ip4 = selectedItem?.ip4;

  const [range, setRange] = useState('1d');
  const [custom, setCustom] = useState(null);
  const [hour, setHour] = useState();
  const [page, setPage] = useState({ current: 1, pageSize: 24 });
  const [list, setList] = useState({ items: [], total: 0, loading: true });
  const [report, setReport] = useState({ buckets: [], loading: true });
  const [exporting, setExporting] = useState(false);

  const window_ = useMemo(() => resolveRange(range, custom), [range, custom]);

  const listOptions = useCallback(
    (p, size) => {
      const o = { ip4, page: p, items: size, created: [window_.from, window_.to] };
      if (hour != null) o.time = hour;
      return o;
    },
    [ip4, window_, hour]
  );

  const loadList = useCallback(async () => {
    if (!ip4) return;
    setList((l) => ({ ...l, loading: true }));
    const res = await request.list({ entity: 'server-process', options: listOptions(page.current, page.pageSize) });
    setList({
      items: Array.isArray(res?.result) ? res.result : [],
      total: parseInt(res?.pagination?.count, 10) || 0,
      loading: false,
    });
  }, [ip4, listOptions, page]);

  const loadReport = useCallback(async () => {
    if (!ip4) return;
    setReport((r) => ({ ...r, loading: true }));
    const res = await request.get({
      entity: `server-process/report?ip4=${encodeURIComponent(ip4)}&from=${window_.from}&to=${window_.to}&bucket=${window_.bucket}`,
    });
    setReport({ buckets: res?.success && Array.isArray(res.result) ? res.result : [], loading: false });
  }, [ip4, window_]);

  useEffect(() => {
    loadList();
  }, [loadList]);
  useEffect(() => {
    loadReport();
  }, [loadReport]);
  useEffect(() => {
    // Giữ nguyên object khi đã ở trang 1 để không tải danh sách 2 lần
    setPage((p) => (p.current === 1 ? p : { ...p, current: 1 }));
  }, [window_, hour]);

  /* ---------- Tổng hợp khoảng thời gian ---------- */
  const summary = useMemo(() => {
    const b = report.buckets;
    if (!b.length) return null;
    const vals = (k) => b.map((x) => x[k]).filter(isNum);
    const avg = (a) => (a.length ? a.reduce((s, v) => s + v, 0) / a.length : null);
    const count = b.reduce((s, x) => s + (x.count || 0), 0);
    // Tăng dung lượng của ổ đầy nhất (cuối kỳ so với đầu kỳ)
    const first = b.find((x) => x.disks?.length);
    const last = [...b].reverse().find((x) => x.disks?.length);
    let disk = null;
    if (first && last) {
      last.disks
        .filter((d) => d.filesystem === 'Local Fixed Disk' || !d.filesystem)
        .forEach((d) => {
          const f = first.disks.find((x) => x.mount === d.mount);
          const pct = d.total ? (d.used / d.total) * 100 : 0;
          if (!disk || pct > disk.pct) disk = { mount: d.mount, pct, growth: f ? d.used - f.used : null };
        });
    }
    return {
      cpuAvg: avg(vals('cpuAvg')),
      cpuMax: vals('cpuMax').length ? Math.max(...vals('cpuMax')) : null,
      memAvg: avg(vals('memAvg')),
      memMax: vals('memMax').length ? Math.max(...vals('memMax')) : null,
      disk,
      count,
      highLoad: b.reduce((s, x) => s + (x.highLoadCount || 0), 0),
    };
  }, [report.buckets]);

  /* ---------- Series cho biểu đồ ---------- */
  const point = (b) => ({ label: b.key, date: bucketLabel(b.key), time: bucketLabel(b.key) });
  const cpuMem = useMemo(
    () => [
      { name: 'CPU', color: token.colorPrimary, points: report.buckets.map((b) => ({ ...point(b), v: b.cpuAvg })) },
      { name: translate('cpu_peak'), color: token.colorError, dashed: true, points: report.buckets.map((b) => ({ ...point(b), v: b.cpuMax })) },
      { name: 'RAM', color: '#13a8a8', points: report.buckets.map((b) => ({ ...point(b), v: b.memAvg })) },
    ],
    [report.buckets, token.colorPrimary, token.colorError]
  );
  const diskSeries = useMemo(() => {
    const mounts = [];
    report.buckets.forEach((b) =>
      (b.disks || []).forEach((d) => {
        if ((d.filesystem === 'Local Fixed Disk' || !d.filesystem) && !mounts.includes(d.mount)) mounts.push(d.mount);
      })
    );
    return mounts.map((m, i) => ({
      name: m,
      color: DISK_COLORS[i % DISK_COLORS.length],
      points: report.buckets.map((b) => {
        const d = (b.disks || []).find((x) => x.mount === m);
        return { ...point(b), v: d && d.total ? (d.used / d.total) * 100 : null };
      }),
    }));
  }, [report.buckets]);

  /* ---------- Bảng snapshot ---------- */
  const mounts = useMemo(() => {
    const out = [];
    list.items.forEach((r) => (r.disk || []).filter(isLocalDisk).forEach((d) => !out.includes(d._mounted) && out.push(d._mounted)));
    return out;
  }, [list.items]);
  const hasPerf = list.items.some((r) => isNum(r.perf?.diskReadMs));
  const hasNet = list.items.some((r) => r.network);
  const diskOf = (r, m) => (r?.disk || []).find((d) => d._mounted === m);

  const columns = [
    {
      title: translate('time'),
      dataIndex: 'created',
      fixed: 'left',
      width: 175,
      render: (v) => <span className="infra-num" style={{ whiteSpace: 'nowrap' }}>{formatDatetime(v)}</span>,
    },
    {
      title: 'CPU',
      width: 170,
      render: (_, r) => (
        <div>
          <Meter value={r.cpu?.currentLoad} />
          {isNum(r.cpu?.peakLoad) && (
            <Text type="secondary" style={{ fontSize: 11 }}>
              {translate('cpu_peak')} {r.cpu.peakLoad.toFixed(0)}%
            </Text>
          )}
        </div>
      ),
    },
    {
      title: 'RAM',
      width: 170,
      render: (_, r) => (
        <div>
          <Meter value={memPercent(r)} />
          <Text type="secondary" style={{ fontSize: 11 }}>
            {formatSizeUnits(r.memory?.usage)} / {formatSizeUnits(r.memory?.total)}
          </Text>
        </div>
      ),
    },
    ...mounts.map((m) => ({
      title: `${translate('disk')} ${m}`,
      key: `disk-${m}`,
      width: 190,
      render: (_, r, i) => {
        const d = diskOf(r, m);
        if (!d) return <Text type="secondary">—</Text>;
        const prev = diskOf(list.items[i + 1], m);
        return (
          <div>
            <Meter value={diskPercent(d)} />
            <span className="pt-disk-sub">
              <Text type="secondary" style={{ fontSize: 11 }}>
                {translate('free')} {formatSizeUnits(d._available)}
              </Text>
              {prev && <DeltaTag bytes={d._used - prev._used} />}
            </span>
          </div>
        );
      },
    })),
    ...(hasPerf
      ? [
          {
            title: (
              <Tooltip title={translate('disk_latency_hint')}>
                {translate('disk_latency')}
              </Tooltip>
            ),
            width: 120,
            align: 'right',
            render: (_, r) =>
              isNum(r.perf?.diskReadMs) ? (
                <span className="infra-num" style={{ fontSize: 12 }}>
                  R {r.perf.diskReadMs.toFixed(1)} · W {r.perf.diskWriteMs?.toFixed(1)} ms
                </span>
              ) : (
                '—'
              ),
          },
        ]
      : []),
    ...(hasNet
      ? [
          {
            title: translate('network'),
            width: 150,
            align: 'right',
            render: (_, r) =>
              r.network ? (
                <span className="infra-num" style={{ fontSize: 12 }}>
                  <ArrowDownOutlined /> {formatRate(r.network.rxSec)} <ArrowUpOutlined /> {formatRate(r.network.txSec)}
                </span>
              ) : (
                '—'
              ),
          },
        ]
      : []),
  ];

  /* ---------- Xuất Excel toàn bộ khoảng thời gian đang lọc (tối đa 2000 snapshot) ---------- */
  const exportExcel = async () => {
    setExporting(true);
    const res = await request.list({ entity: 'server-process', options: listOptions(1, 2000) });
    setExporting(false);
    const rows = Array.isArray(res?.result) ? res.result : [];
    if (!rows.length) return message.info(translate('no_data'));
    const gb = (v) => (isNum(v) ? Math.round((v / 1073741824) * 100) / 100 : '');
    const cols = [
      { title: translate('time'), dataIndex: 'time' },
      { title: 'CPU (%)', dataIndex: 'cpu' },
      { title: `${translate('cpu_peak')} (%)`, dataIndex: 'cpuPeak' },
      { title: 'RAM (%)', dataIndex: 'ram' },
      { title: 'RAM used (GB)', dataIndex: 'ramUsed' },
      { title: 'RAM total (GB)', dataIndex: 'ramTotal' },
      ...mounts.flatMap((m) => [
        { title: `${m} used (GB)`, dataIndex: `${m}_used` },
        { title: `${m} total (GB)`, dataIndex: `${m}_total` },
        { title: `${m} (%)`, dataIndex: `${m}_pct` },
      ]),
    ];
    const data = rows.map((r) => {
      const row = {
        time: formatDatetime(r.created),
        cpu: isNum(r.cpu?.currentLoad) ? Math.round(r.cpu.currentLoad * 10) / 10 : '',
        cpuPeak: isNum(r.cpu?.peakLoad) ? Math.round(r.cpu.peakLoad * 10) / 10 : '',
        ram: Math.round(memPercent(r) * 10) / 10,
        ramUsed: gb(r.memory?.usage),
        ramTotal: gb(r.memory?.total),
      };
      mounts.forEach((m) => {
        const d = diskOf(r, m);
        row[`${m}_used`] = gb(d?._used);
        row[`${m}_total`] = gb(d?._blocks);
        row[`${m}_pct`] = d ? Math.round(diskPercent(d) * 10) / 10 : '';
      });
      return row;
    });
    const d = new Date();
    new Excel()
      .addSheet('server-process')
      .addColumns(cols)
      .addDataSource(data)
      .saveAs(`${selectedItem.title || ip4}-${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}.xlsx`);
  };

  const refresh = () => {
    loadList();
    loadReport();
  };

  return (
    <div className="infra-stack">
      <Card size="small" className="infra-section">
        <div className="pt-toolbar">
          <Space wrap size={8}>
            <Segmented
              value={range}
              onChange={(v) => {
                setRange(v);
                if (v !== 'custom') setCustom(null);
              }}
              options={[
                { value: '1d', label: '24h' },
                { value: '7d', label: translate('days_7') },
                { value: '30d', label: translate('days_30') },
                { value: 'custom', label: translate('custom_range') },
              ]}
            />
            {range === 'custom' && <RangePicker value={custom} onChange={setCustom} allowClear={false} />}
            <Select
              allowClear
              value={hour}
              onChange={setHour}
              placeholder={translate('all_hours')}
              style={{ width: 150 }}
              options={Array.from({ length: 24 }, (_, h) => ({ value: h, label: `${pad(h)}:00` }))}
            />
          </Space>
          <Space size={8}>
            <Button icon={<FileExcelOutlined />} loading={exporting} onClick={exportExcel}>
              {translate('export_excel')}
            </Button>
            <Button icon={<ReloadOutlined />} onClick={refresh} aria-label={translate('refresh')} />
          </Space>
        </div>
      </Card>

      {report.loading && !report.buckets.length ? (
        <LoadingState rows={4} />
      ) : !summary ? (
        <Card size="small" className="infra-section">
          <EmptyState description={translate('no_data_in_range')} />
        </Card>
      ) : (
        <>
          <div className="infra-stat-grid">
            <StatCard label={translate('cpu_avg')} value={`${summary.cpuAvg?.toFixed(1) ?? '—'}%`} hint={`${translate('cpu_peak')} ${summary.cpuMax?.toFixed(0) ?? '—'}%`} />
            <StatCard label={translate('ram_avg')} value={`${summary.memAvg?.toFixed(1) ?? '—'}%`} hint={isNum(summary.memMax) ? `Max ${summary.memMax.toFixed(0)}%` : null} />
            {summary.disk && (
              <StatCard
                label={`${translate('fullest_disk')} ${summary.disk.mount}`}
                value={`${summary.disk.pct.toFixed(0)}%`}
                hint={summary.disk.growth != null ? `${summary.disk.growth >= 0 ? '+' : '−'}${formatSizeUnits(Math.abs(summary.disk.growth))} ${translate('in_range')}` : null}
              />
            )}
            <StatCard
              label={translate('snapshots')}
              value={summary.count}
              hint={summary.highLoad ? `${summary.highLoad} ${translate('high_load_snapshots')}` : translate('no_high_load')}
            />
          </div>

          <div className="infra-grid-2">
            <Card size="small" className="infra-section" title={`CPU & RAM (%)`} extra={<Legend series={cpuMem} />}>
              <LineChart id="pt-cpumem" series={cpuMem} height={220} />
            </Card>
            <Card size="small" className="infra-section" title={`${translate('disk_usage')} (%)`} extra={<Legend series={diskSeries} />}>
              <LineChart id="pt-disk" series={diskSeries} height={220} />
            </Card>
          </div>
        </>
      )}

      <Card
        size="small"
        className="infra-section"
        title={translate('snapshots')}
        extra={
          <Text type="secondary" style={{ fontSize: 12 }}>
            {hour != null ? `${translate('at_hour')} ${pad(hour)}:00 · ` : ''}
            {list.total} {translate('records_lower')}
          </Text>
        }
      >
        <Table
          className="infra-table"
          size="small"
          rowKey="_id"
          loading={list.loading}
          columns={columns}
          dataSource={list.items}
          scroll={{ x: 'max-content' }}
          expandable={{
            rowExpandable: (r) => !!(r.topProcesses || r.services || r.network || r.perf),
            expandedRowRender: (r) => <SnapshotDetail record={r} translate={translate} />,
          }}
          pagination={{
            current: page.current,
            pageSize: page.pageSize,
            total: list.total,
            size: 'small',
            showSizeChanger: true,
            pageSizeOptions: [24, 48, 168],
            onChange: (current, pageSize) => setPage({ current, pageSize }),
          }}
        />
      </Card>
    </div>
  );
}
