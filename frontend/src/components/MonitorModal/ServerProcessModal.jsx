import { useEffect, useMemo, useRef, useState } from 'react';
import { Empty, Modal, Segmented, Space, Spin, Table, Tag, Typography, theme } from 'antd';
import useLanguage from '@/locale/useLanguage';
import { useMonitorContext } from '@/context/monitor';
import { useDispatch, useSelector } from 'react-redux';
import { monitor } from '@/redux/monitor/actions';
import {
  formatDate,
  formatDatetime,
  formatGB,
  formatPercent,
  formatSizeUnits,
  formatTime,
} from '@/utils/helpers';
import './style.css';
import { ProTable } from '@ant-design/pro-components';
import {
  ArrowDownOutlined,
  ArrowUpOutlined,
  ClockCircleOutlined,
  DesktopOutlined,
  HddOutlined,
} from '@ant-design/icons';
import { selectHistoryItems } from '@/redux/monitor/selectors';
import { request } from '@/request';
import { formatRate, formatUptime, healthIssues } from '@/utils/serverHealth';

const { Text } = Typography;

/* =====================================================================
 * Helpers
 * ===================================================================== */
const isLocalDisk = (d) => d?._filesystem === 'Local Fixed Disk';

// Khoảng thời gian cho biểu đồ xu hướng (API server-process/report).
const RANGES = {
  '1d': { days: 1, bucket: 'hour', label: '24h' },
  '7d': { days: 7, bucket: 'hour', label: '7 ngày' },
  '30d': { days: 30, bucket: 'day', label: '30 ngày' },
  '90d': { days: 90, bucket: 'day', label: '90 ngày' },
};

const isNum = (v) => typeof v === 'number' && !Number.isNaN(v);

// Ngưỡng cảnh báo dùng chung cho CPU / RAM / Disk
const levelColor = (pct, token) =>
  pct >= 90 ? token.colorError : pct >= 75 ? token.colorWarning : token.colorPrimary;

const toPct = (used, total) => (total > 0 ? (used / total) * 100 : 0);
const round1 = (n) => Math.round((Number(n) || 0) * 10) / 10;

function useWidth(initial = 600) {
  const ref = useRef(null);
  const [width, setWidth] = useState(initial);
  useEffect(() => {
    if (!ref.current || typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(([entry]) => {
      setWidth(Math.max(240, Math.floor(entry.contentRect.width)));
    });
    ro.observe(ref.current);
    return () => ro.disconnect();
  }, []);
  return [ref, width];
}

/* =====================================================================
 * Chart components (SVG thuần, không phụ thuộc thư viện chart)
 * ===================================================================== */

// Biểu đồ đường/vùng nhiều series, trục Y 0–100%
// max: giá trị trục Y tối đa (mặc định 100 cho %, 'auto' = theo dữ liệu); format: định dạng giá trị.
// Điểm có v = null (bản ghi cũ chưa có chỉ số) được bỏ qua, đường bị ngắt tại đó.
function LineChart({ id, series, height = 260, max = 100, format = (v) => `${v.toFixed(1)}%` }) {
  const { token } = theme.useToken();
  const [ref, width] = useWidth();
  const [hover, setHover] = useState(null);

  const n = series[0]?.points.length || 0;
  if (n === 0) {
    return (
      <div ref={ref}>
        <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="No data" />
      </div>
    );
  }

  const dataMax = Math.max(0, ...series.flatMap((s) => s.points.map((p) => (isNum(p.v) ? p.v : 0))));
  const top = max === 'auto' ? niceMax(dataMax) : max;
  const grid = [0, 0.25, 0.5, 0.75, 1].map((f) => f * top);

  const m = { t: 12, r: 16, b: 28, l: max === 'auto' ? 64 : 42 };
  const iw = width - m.l - m.r;
  const ih = height - m.t - m.b;
  const x = (i) => (n <= 1 ? m.l + iw / 2 : m.l + (i / (n - 1)) * iw);
  const y = (v) => m.t + ih - (Math.min(Math.max(v, 0), top) / (top || 1)) * ih;

  const linePath = (pts) => {
    let pen = false;
    return pts
      .map((p, i) => {
        if (!isNum(p.v)) {
          pen = false;
          return '';
        }
        const cmd = pen ? 'L' : 'M';
        pen = true;
        return `${cmd}${x(i)},${y(p.v)}`;
      })
      .join(' ');
  };
  const hasGap = (pts) => pts.some((p) => !isNum(p.v));
  const areaPath = (pts) =>
    `${linePath(pts)} L${x(pts.length - 1)},${y(0)} L${x(0)},${y(0)} Z`;

  const sameDay = series[0].points[0].date === series[0].points[n - 1].date;
  const tickCount = Math.min(n, Math.max(2, Math.floor(iw / 110)));
  const ticks = Array.from({ length: tickCount }, (_, k) =>
    tickCount === 1 ? 0 : Math.round((k / (tickCount - 1)) * (n - 1))
  );

  const handleMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const px = e.clientX - rect.left;
    const idx = Math.round(((px - m.l) / (iw || 1)) * (n - 1));
    setHover(Math.min(Math.max(idx, 0), n - 1));
  };

  return (
    <div ref={ref} style={{ position: 'relative' }}>
      <svg width={width} height={height} onMouseMove={handleMove} onMouseLeave={() => setHover(null)}>
        <defs>
          {series.map((s, si) => (
            <linearGradient key={si} id={`${id}-g${si}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={s.color} stopOpacity="0.22" />
              <stop offset="100%" stopColor={s.color} stopOpacity="0" />
            </linearGradient>
          ))}
        </defs>

        {grid.map((g) => (
          <g key={g}>
            <line
              x1={m.l}
              x2={width - m.r}
              y1={y(g)}
              y2={y(g)}
              stroke={token.colorBorderSecondary}
              strokeDasharray={g === 0 ? '0' : '3 4'}
            />
            <text x={m.l - 8} y={y(g) + 4} textAnchor="end" fontSize="11" fill={token.colorTextTertiary}>
              {max === 'auto' ? format(g) : `${g}%`}
            </text>
          </g>
        ))}

        {ticks.map((i) => (
          <text
            key={i}
            x={x(i)}
            y={height - 8}
            textAnchor={i === 0 ? 'start' : i === n - 1 ? 'end' : 'middle'}
            fontSize="11"
            fill={token.colorTextTertiary}
          >
            {sameDay ? series[0].points[i].time : series[0].points[i].date}
          </text>
        ))}

        {series.map((s, si) => (
          <g key={si}>
            {n > 1 && !s.dashed && !hasGap(s.points) && (
              <path d={areaPath(s.points)} fill={`url(#${id}-g${si})`} />
            )}
            <path
              d={linePath(s.points)}
              fill="none"
              stroke={s.color}
              strokeWidth="2"
              strokeDasharray={s.dashed ? '5 4' : undefined}
              strokeLinejoin="round"
              strokeLinecap="round"
            />
            {n === 1 && isNum(s.points[0].v) && <circle cx={x(0)} cy={y(s.points[0].v)} r="4" fill={s.color} />}
          </g>
        ))}

        {hover !== null && (
          <g>
            <line
              x1={x(hover)}
              x2={x(hover)}
              y1={m.t}
              y2={m.t + ih}
              stroke={token.colorTextQuaternary}
              strokeDasharray="3 3"
            />
            {series.map((s, si) => !isNum(s.points[hover].v) ? null : (
              <circle
                key={si}
                cx={x(hover)}
                cy={y(s.points[hover].v)}
                r="4"
                fill={token.colorBgContainer}
                stroke={s.color}
                strokeWidth="2"
              />
            ))}
          </g>
        )}
      </svg>

      {hover !== null && (
        <div
          style={{
            position: 'absolute',
            top: 8,
            left: x(hover) > width * 0.6 ? undefined : x(hover) + 12,
            right: x(hover) > width * 0.6 ? width - x(hover) + 12 : undefined,
            pointerEvents: 'none',
            padding: '8px 12px',
            borderRadius: 8,
            background: token.colorBgElevated,
            boxShadow: token.boxShadowSecondary,
            fontSize: 12,
            zIndex: 2,
          }}
        >
          <div style={{ color: token.colorTextSecondary, marginBottom: 4 }}>
            {series[0].points[hover].label}
          </div>
          {series.map((s) => (
            <div key={s.name} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <span style={{ width: 8, height: 8, borderRadius: 2, background: s.color }} />
              <span style={{ flex: 1 }}>{s.name}</span>
              <b className="spm-num">{isNum(s.points[hover].v) ? format(s.points[hover].v) : '-'}</b>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// Làm tròn trục Y lên mốc dễ đọc: 1, 2, 5 x 10^n
function niceMax(v) {
  if (!v || v <= 0) return 1;
  const p = Math.pow(10, Math.floor(Math.log10(v)));
  const f = v / p;
  return (f <= 1 ? 1 : f <= 2 ? 2 : f <= 5 ? 5 : 10) * p;
}

// Đường nhỏ gọn cho thẻ disk
function Sparkline({ points, color }) {
  if (points.length < 2) return <div style={{ height: 36 }} />;
  const vals = points.map((p) => p.v);
  const min = Math.min(...vals);
  const max = Math.max(...vals);
  const span = max - min || 1;
  const d = points
    .map((p, i) => {
      const px = (i / (points.length - 1)) * 100;
      const py = 30 - ((p.v - min) / span) * 26 - 2;
      return `${i === 0 ? 'M' : 'L'}${px},${py}`;
    })
    .join(' ');
  return (
    <svg viewBox="0 0 100 30" preserveAspectRatio="none" style={{ width: '100%', height: 36, display: 'block' }}>
      <path d={d} fill="none" stroke={color} strokeWidth="1.8" vectorEffect="non-scaling-stroke" strokeLinejoin="round" />
    </svg>
  );
}

function Legend({ series }) {
  return (
    <Space size={16}>
      {series.map((s) => (
        <span key={s.name} style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 12 }}>
          <span
            style={{
              width: 10,
              height: s.dashed ? 2 : 10,
              borderRadius: 3,
              background: s.color,
            }}
          />
          {s.name}
        </span>
      ))}
    </Space>
  );
}

const PERF_LABELS = {
  diskQueue: 'Hàng đợi đĩa',
  diskReadMs: 'Đọc (ms)',
  diskWriteMs: 'Ghi (ms)',
  diskBusy: 'Đĩa bận (%)',
  cpuQueue: 'Hàng đợi CPU',
  pagesSec: 'Pages/s',
  tcpEstablished: 'TCP',
  loadAvg: 'Load avg',
  diskReadPerSec: 'Đọc/s',
  diskWritePerSec: 'Ghi/s',
};

// Chi tiết 1 snapshot: top process (chỉ có khi tải cao), service, mạng, perf counter.
function SnapshotDetail({ record, translate }) {
  const procColumns = [
    { title: 'PID', dataIndex: 'pid', width: 80 },
    { title: translate('name'), dataIndex: 'name' },
    { title: 'CPU %', dataIndex: 'cpu', width: 80, render: (v) => (isNum(v) ? v.toFixed(1) : '-') },
    { title: 'RAM %', dataIndex: 'mem', width: 80, render: (v) => (isNum(v) ? v.toFixed(1) : '-') },
    { title: 'RSS', dataIndex: 'memRss', width: 110, render: (v) => (isNum(v) ? formatSizeUnits(v * 1024) : '-') },
  ];
  const tp = record.topProcesses;
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      <Space size={[16, 4]} wrap style={{ fontSize: 12 }}>
        {record.uptime != null && <span>Uptime: <b>{formatUptime(record.uptime)}</b></span>}
        {record.network && (
          <span>
            {translate('network')}: <ArrowDownOutlined /> {formatRate(record.network.rxSec)} <ArrowUpOutlined />{' '}
            {formatRate(record.network.txSec)}
          </span>
        )}
        {record.perf &&
          Object.keys(record.perf).map((k) => (
            <span key={k}>
              {PERF_LABELS[k] || k}: <b>{Array.isArray(record.perf[k]) ? record.perf[k].join(' / ') : record.perf[k] ?? '-'}</b>
            </span>
          ))}
        {(record.services || []).map((sv) => (
          <Tag key={sv.name} color={sv.running ? 'green' : 'red'}>
            {sv.name}
          </Tag>
        ))}
      </Space>
      {tp && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(380px, 1fr))', gap: 12 }}>
          <Table
            size="small"
            rowKey="pid"
            title={() => `${translate('top_process_cpu')} (${tp.total ?? '-'} processes)`}
            columns={procColumns}
            dataSource={tp.byCpu}
            pagination={false}
          />
          <Table
            size="small"
            rowKey="pid"
            title={() => translate('top_process_ram')}
            columns={procColumns}
            dataSource={tp.byMem}
            pagination={false}
          />
        </div>
      )}
    </div>
  );
}

function Ring({ value, color, size = 64 }) {
  const { token } = theme.useToken();
  const stroke = 7;
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const dash = (Math.min(Math.max(value, 0), 100) / 100) * c;
  return (
    <svg width={size} height={size} style={{ flex: 'none' }}>
      <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={token.colorFillSecondary} strokeWidth={stroke} />
      <circle
        cx={size / 2}
        cy={size / 2}
        r={r}
        fill="none"
        stroke={color}
        strokeWidth={stroke}
        strokeLinecap="round"
        strokeDasharray={`${dash} ${c - dash}`}
        transform={`rotate(-90 ${size / 2} ${size / 2})`}
      />
    </svg>
  );
}

/* =====================================================================
 * Modal
 * ===================================================================== */
export default function ServerProcessModal({ serverIp }) {
  const translate = useLanguage();
  const dispatch = useDispatch();
  const { token } = theme.useToken();

  const entity = 'server-process';
  const { result: listResult, isLoading: listIsLoading } = useSelector(selectHistoryItems);
  const { pagination, items: dataSource } = listResult;
  const [options, setOptions] = useState();

  const [disks, setDisks] = useState([]);
  const [columns, setColumns] = useState([]);

  const { state, monitorContextAction } = useMonitorContext();

  const { serverProcessModal } = state;
  const { modalServerProcess } = monitorContextAction;

  /* ---------- Báo cáo xu hướng (gom theo giờ/ngày ở backend) ---------- */
  const [range, setRange] = useState('1d');
  const [report, setReport] = useState(null);
  const [reportLoading, setReportLoading] = useState(false);
  // false = backend chưa có API report -> ẩn bộ chọn khoảng thời gian, dùng dữ liệu bảng như cũ.
  const [reportAvailable, setReportAvailable] = useState(true);

  useEffect(() => {
    if (!serverIp || !serverProcessModal?.isOpen) return;
    const r = RANGES[range];
    const to = Date.now();
    let cancelled = false;
    setReportLoading(true);
    request
      .get({
        entity: `server-process/report?ip4=${encodeURIComponent(serverIp)}&from=${to - r.days * 86400000}&to=${to}&bucket=${r.bucket}`,
      })
      .then((response) => {
        if (cancelled) return;
        setReport(response?.success ? response.result : null);
        setReportAvailable(!!response?.success);
      })
      .finally(() => !cancelled && setReportLoading(false));
    return () => {
      cancelled = true;
    };
  }, [serverIp, range, serverProcessModal?.isOpen]);

  const hasPeak = (dataSource || []).some((e) => isNum(e.cpu?.peakLoad));
  const hasPerf = (dataSource || []).some((e) => e.perf && isNum(e.perf.diskReadMs));

  const defaultColumns = [
    {
      title: translate('date'),
      dataIndex: 'created',
      key: 'date',
      render: (text) => formatDate(text),
    },
    {
      title: translate('time'),
      dataIndex: 'created',
      key: 'time',
      render: (text) => formatTime(text),
    },
    {
      title: 'CPU',
      align: 'center',
      children: [
        {
          title: `${translate('capacity')} (Core/Socket)`,
          key: 'cpu_capacity',
          align: 'center',
          width: 130,
          render: (_, record) => `${record.cpu?.cores ?? '-'}/${record.cpu?.sockets ?? '-'}`,
        },
        {
          title: `${translate('usage')} (%)`,
          key: 'cpu_usage',
          dataIndex: ['cpu', 'currentLoad'],
          align: 'center',
          width: 100,
          render: (text) => formatPercent(text),
        },
        // Chỉ hiện khi có dữ liệu từ server-agent v2
        ...(hasPeak
          ? [
              {
                title: `${translate('cpu_peak')} (%)`,
                key: 'cpu_peak',
                dataIndex: ['cpu', 'peakLoad'],
                align: 'center',
                width: 90,
                render: (v) => (isNum(v) ? formatPercent(v) : '-'),
              },
            ]
          : []),
      ],
    },
    {
      title: 'RAM',
      align: 'center',
      children: [
        {
          title: `${translate('capacity')} (Gb)`,
          key: 'memory_capacity',
          dataIndex: ['memory', 'total'],
          align: 'center',
          width: 110,
          render: (text) => formatGB(text),
        },
        {
          title: `${translate('usage')} (%)`,
          key: 'memory_usage',
          dataIndex: 'memory',
          align: 'center',
          width: 100,
          render: (memory) =>
            memory?.total ? formatPercent((memory.usage / memory.total) * 100) : '-',
        },
      ],
    },
    ...(hasPerf
      ? [
          {
            title: translate('disk_io'),
            align: 'center',
            children: [
              {
                title: translate('disk_read_ms'),
                key: 'disk_read_ms',
                dataIndex: ['perf', 'diskReadMs'],
                align: 'center',
                width: 90,
                render: (v) => (isNum(v) ? v.toFixed(1) : '-'),
              },
              {
                title: translate('disk_write_ms'),
                key: 'disk_write_ms',
                dataIndex: ['perf', 'diskWriteMs'],
                align: 'center',
                width: 90,
                render: (v) => (isNum(v) ? v.toFixed(1) : '-'),
              },
              {
                title: translate('disk_queue'),
                key: 'disk_queue',
                dataIndex: ['perf', 'diskQueue'],
                align: 'center',
                width: 80,
                render: (v) => (isNum(v) ? v.toFixed(2) : '-'),
              },
            ],
          },
        ]
      : []),
  ];

  /* ---------- Dữ liệu cho biểu đồ (dataSource đang sắp xếp mới -> cũ) ---------- */
  const chrono = useMemo(() => [...(dataSource || [])].reverse(), [dataSource]);
  const latest = dataSource?.[0];

  // b.key: "YYYY-MM-DD HH:00" (theo giờ) hoặc "YYYY-MM-DD" (theo ngày), đã quy đổi múi giờ ở backend.
  // Trục X: "29/10 11h" khi gom theo giờ, "29/10" khi gom theo ngày.
  const reportPoint = (b) => {
    const day = `${b.key.slice(8, 10)}/${b.key.slice(5, 7)}`;
    const label = b.key.length > 10 ? `${day} ${b.key.slice(11, 13)}h` : day;
    return { label: b.key, date: label, time: label };
  };

  const cpuMemSeries = useMemo(() => {
    if (report && report.length) {
      return [
        {
          name: 'CPU',
          color: token.colorPrimary,
          points: report.map((b) => ({ ...reportPoint(b), v: b.cpuAvg })),
        },
        {
          name: translate('cpu_peak'),
          color: token.colorError,
          dashed: true,
          points: report.map((b) => ({ ...reportPoint(b), v: b.cpuMax })),
        },
        {
          name: 'RAM',
          color: '#13a8a8',
          points: report.map((b) => ({ ...reportPoint(b), v: b.memAvg })),
        },
      ];
    }
    // Backend chưa có API report: dùng dữ liệu của trang bảng hiện tại như trước.
    const base = (e) => ({
      label: formatDatetime(e.created),
      date: formatDate(e.created),
      time: formatTime(e.created),
    });
    return [
      {
        name: 'CPU',
        color: token.colorPrimary,
        points: chrono.map((e) => ({ ...base(e), v: round1(e.cpu?.currentLoad) })),
      },
      {
        name: 'RAM',
        color: '#13a8a8',
        points: chrono.map((e) => ({
          ...base(e),
          v: round1(toPct(e.memory?.usage, e.memory?.total)),
        })),
      },
    ];
  }, [chrono, report, token.colorPrimary]);

  // Độ trễ đĩa (ms) và lưu lượng mạng - chỉ có từ server-agent v2
  const latencySeries = useMemo(() => {
    if (!report || !report.some((b) => isNum(b.diskReadMsAvg) || isNum(b.diskWriteMsAvg))) return null;
    return [
      { name: translate('disk_read_ms'), color: token.colorPrimary, points: report.map((b) => ({ ...reportPoint(b), v: b.diskReadMsAvg })) },
      { name: translate('disk_write_ms'), color: token.colorWarning, points: report.map((b) => ({ ...reportPoint(b), v: b.diskWriteMsAvg })) },
    ];
  }, [report]);

  const networkSeries = useMemo(() => {
    if (!report || !report.some((b) => isNum(b.rxSecAvg) || isNum(b.txSecAvg))) return null;
    return [
      { name: translate('network_in'), color: '#13a8a8', points: report.map((b) => ({ ...reportPoint(b), v: b.rxSecAvg })) },
      { name: translate('network_out'), color: '#722ed1', points: report.map((b) => ({ ...reportPoint(b), v: b.txSecAvg })) },
    ];
  }, [report]);

  // Mỗi ổ Local Fixed Disk -> 1 thẻ, lịch sử % dùng theo thời gian
  const diskCards = useMemo(() => {
    if (!latest || !Array.isArray(latest.disk)) return [];
    const cards = [];
    latest.disk.forEach((d, i) => {
      if (!isLocalDisk(d)) return;
      if (report && report.length) {
        // Lịch sử % dùng theo khoảng thời gian đã chọn, khớp ổ theo ký tự ổ đĩa.
        const pts = report
          .map((b) => {
            const x = b.disks.find((k) => k.mount === d._mounted);
            return x && x.total > 0
              ? { label: b.key, v: round1(toPct(x.used, x.total)), used: x.used }
              : null;
          })
          .filter(Boolean);
        cards.push({
          index: i,
          mount: d._mounted ?? `disk_${i + 1}`,
          total: d._blocks,
          used: d._used,
          free: d._available,
          pct: toPct(d._used, d._blocks),
          points: pts,
          delta: pts.length > 1 ? pts[pts.length - 1].used - pts[0].used : null,
        });
        return;
      }
      const points = chrono
        .filter((e) => isLocalDisk(e.disk?.[i]))
        .map((e) => ({
          label: formatDatetime(e.created),
          v: round1(toPct(e.disk[i]._used, e.disk[i]._blocks)),
          used: e.disk[i]._used,
        }));
      const first = points[0]?.used;
      const last = points[points.length - 1]?.used;
      cards.push({
        index: i,
        mount: d._mounted ?? `disk_${i + 1}`,
        total: d._blocks,
        used: d._used,
        free: d._available,
        pct: toPct(d._used, d._blocks),
        points,
        delta: first != null && last != null ? last - first : null,
      });
    });
    return cards;
  }, [latest, chrono, report]);

  const issues = useMemo(() => healthIssues(latest), [latest]);

  const cpuNow = Number(latest?.cpu?.currentLoad) || 0;
  const memNow = toPct(latest?.memory?.usage, latest?.memory?.total);
  const worstDisk = diskCards.reduce((w, d) => (!w || d.pct > w.pct ? d : w), null);

  /* ---------- Logic tải dữ liệu & cột (giữ nguyên) ---------- */
  const handelDataTableLoad = (pagination) => {
    const option = {
      ...options,
      page: pagination.current || 1,
      items: pagination.pageSize || 20,
      ip4: serverIp,
    };
    setOptions(option);
  };

  useEffect(() => {
    if (serverIp) {
      const option = {
        page: pagination.current || 1,
        items: pagination.pageSize || 20,
        ip4: serverIp,
      };
      setOptions(option);
    }
  }, [serverIp]);

  useEffect(() => {
    let disks = [];

    dataSource.forEach((x) => {
      let a = 0;
      let b = 0;
      x.disk?.forEach((o) => {
        if (o._filesystem === 'Local Fixed Disk') {
          a = a + 1;
        }
      });
      if (a > b) {
        b = a;
        disks = x.disk;
      }
    });

    let array = [];
    disks.forEach((o, index) => {
      if (o._filesystem == 'Local Fixed Disk') {
        array.push({
          title: translate(o._mounted?.toLowerCase().replace(':', '') ?? `disk_${index + 1}`),
          children: [
            {
              title: translate('capacity'),
              dataIndex: ['disk', `${index}`, '_blocks'],
              key: ['disk', `${index}`, '_blocks'],
              width: 100,
              render: (text) => {
                return formatSizeUnits(text);
              },
            },
            {
              title: translate('usage'),
              dataIndex: ['disk', `${index}`, '_used'],
              key: ['disk', `${index}`, '_used'],
              width: 100,
              render: (text) => {
                return formatSizeUnits(text);
              },
            },
            {
              title: translate('free'),
              dataIndex: ['disk', `${index}`, '_available'],
              key: ['disk', `${index}`, '_available'],
              width: 100,
              render: (text) => {
                return formatSizeUnits(text);
              },
            },
            {
              title: translate('rate_usage'),
              dataIndex: ['disk', `${index}`, '_capacity'],
              key: ['disk', `${index}`, '_capacity'],
              width: 100,
            },
            {
              title: translate('status'),
              key: ['disk', `${index}`, 'status'],
              width: 100,
              render: (_, record, i) => {
                const current = record.disk?.[index]?._used;
                const previous = dataSource[i + 1]?.disk?.[index]?._used;

                if (current == null || previous == null) {
                  return '-';
                }

                const between = current - previous;

                return between >= 0 ? (
                  <Tag color="green">
                    <ArrowUpOutlined /> {formatSizeUnits(Math.abs(between))}
                  </Tag>
                ) : (
                  <Tag color="red">
                    <ArrowDownOutlined /> {formatSizeUnits(Math.abs(between))}
                  </Tag>
                );
              },
            },
          ],
        });
      }
    });
    setDisks(array);
  }, [dataSource]);

  useEffect(() => {
    // Luôn cập nhật cột (trước đây server không có ổ "Local Fixed Disk", ví dụ Linux, thì bảng không có cột nào).
    setColumns([...defaultColumns, ...disks]);
  }, [disks, hasPeak, hasPerf]);

  useEffect(() => {
    if (options != undefined) {
      dispatch(monitor.history({ entity, options }));
    }
  }, [options]);

  const handleOk = () => {
    modalServerProcess.close();
  };

  const handleCancel = () => {
    modalServerProcess.close();
  };

  /* ---------- UI ---------- */
  const panel = {
    border: `1px solid ${token.colorBorderSecondary}`,
    borderRadius: 12,
    padding: 20,
    background: token.colorBgContainer,
  };

  const sectionTitle = (text, extra) => (
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
      <Text strong style={{ fontSize: 16 }}>
        {text}
      </Text>
      {extra}
    </div>
  );

  return (
    <Modal
      title={
        <Space>
          <DesktopOutlined />
          {translate('server_process_modal')}
          <Tag color="blue" style={{ marginLeft: 4 }}>
            {serverIp}
          </Tag>
        </Space>
      }
      open={serverProcessModal?.isOpen}
      onOk={handleOk}
      onCancel={handleCancel}
      width={1500}
      styles={{ body: { background: token.colorBgLayout, padding: 16 } }}
    >
      <style>{`
        .spm-num { font-variant-numeric: tabular-nums; }
        .spm-grid-kpi { display: grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap: 12px; }
        .spm-grid-disk { display: grid; grid-template-columns: repeat(auto-fill, minmax(260px, 1fr)); gap: 12px; }
      `}</style>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        {/* ---------- KPI hiện tại ---------- */}
        <div className="spm-grid-kpi">
          <div style={{ ...panel, display: 'flex', alignItems: 'center', gap: 14, padding: 16 }}>
            <Ring value={cpuNow} color={levelColor(cpuNow, token)} />
            <div>
              <Text type="secondary" style={{ fontSize: 12 }}>
                CPU
              </Text>
              <div className="spm-num" style={{ fontSize: 24, fontWeight: 600, lineHeight: 1.2 }}>
                {cpuNow.toFixed(1)}%
              </div>
              <Text type="secondary" style={{ fontSize: 12 }}>
                {latest?.cpu?.cores ?? '-'} cores / {latest?.cpu?.sockets ?? '-'} sockets
                {isNum(latest?.cpu?.peakLoad) && ` · ${translate('cpu_peak')} ${latest.cpu.peakLoad.toFixed(0)}%`}
              </Text>
            </div>
          </div>

          <div style={{ ...panel, display: 'flex', alignItems: 'center', gap: 14, padding: 16 }}>
            <Ring value={memNow} color={levelColor(memNow, token)} />
            <div>
              <Text type="secondary" style={{ fontSize: 12 }}>
                RAM
              </Text>
              <div className="spm-num" style={{ fontSize: 24, fontWeight: 600, lineHeight: 1.2 }}>
                {memNow.toFixed(1)}%
              </div>
              <Text type="secondary" style={{ fontSize: 12 }}>
                {formatSizeUnits(latest?.memory?.usage)} / {formatSizeUnits(latest?.memory?.total)}
                {isNum(latest?.memory?.swapTotal) && latest.memory.swapTotal > 0 &&
                  ` · Swap ${formatSizeUnits(latest.memory.swapUsed)}`}
              </Text>
            </div>
          </div>

          <div style={{ ...panel, display: 'flex', alignItems: 'center', gap: 14, padding: 16 }}>
            <Ring value={worstDisk?.pct || 0} color={levelColor(worstDisk?.pct || 0, token)} />
            <div>
              <Text type="secondary" style={{ fontSize: 12 }}>
                Fullest disk
              </Text>
              <div className="spm-num" style={{ fontSize: 24, fontWeight: 600, lineHeight: 1.2 }}>
                {worstDisk ? `${worstDisk.mount} ${worstDisk.pct.toFixed(0)}%` : '-'}
              </div>
              <Text type="secondary" style={{ fontSize: 12 }}>
                {diskCards.length} local disks
              </Text>
            </div>
          </div>

          <div style={{ ...panel, display: 'flex', alignItems: 'center', gap: 14, padding: 16 }}>
            <div
              style={{
                width: 64,
                height: 64,
                borderRadius: 16,
                display: 'grid',
                placeItems: 'center',
                fontSize: 24,
                color: token.colorPrimary,
                background: token.colorPrimaryBg,
                flex: 'none',
              }}
            >
              <ClockCircleOutlined />
            </div>
            <div>
              <Text type="secondary" style={{ fontSize: 12 }}>
                Last record
              </Text>
              <div className="spm-num" style={{ fontSize: 18, fontWeight: 600, lineHeight: 1.3 }}>
                {latest ? formatTime(latest.created) : '-'}
              </div>
              <Text type="secondary" style={{ fontSize: 12 }}>
                {latest ? formatDate(latest.created) : ''}
              </Text>
            </div>
          </div>
        </div>

        {/* ---------- Tình trạng & cảnh báo (server-agent v2) ---------- */}
        {latest && (
          <div style={panel}>
            {sectionTitle(
              translate('server_health'),
              latest.agentVersion ? (
                <Text type="secondary" style={{ fontSize: 12 }}>
                  {latest.hostname} · agent {latest.agentVersion}
                </Text>
              ) : null
            )}
            <Space size={[6, 6]} wrap style={{ marginBottom: 12 }}>
              {issues.length === 0 ? (
                <Tag color="green">{translate('no_issue')}</Tag>
              ) : (
                issues.map((i) => (
                  <Tag key={i.key} color={i.level === 'error' ? 'red' : 'orange'}>
                    {i.label}
                  </Tag>
                ))
              )}
            </Space>
            <div className="spm-grid-kpi">
              {latest.uptime != null && (
                <div>
                  <Text type="secondary" style={{ fontSize: 12 }}>Uptime</Text>
                  <div className="spm-num" style={{ fontWeight: 600 }}>{formatUptime(latest.uptime)}</div>
                </div>
              )}
              {latest.network && (
                <div>
                  <Text type="secondary" style={{ fontSize: 12 }}>
                    {translate('network')} ({latest.network.iface})
                  </Text>
                  <div className="spm-num" style={{ fontWeight: 600 }}>
                    <ArrowDownOutlined /> {formatRate(latest.network.rxSec)} <ArrowUpOutlined />{' '}
                    {formatRate(latest.network.txSec)}
                  </div>
                  {(latest.network.rxErrors > 0 || latest.network.txErrors > 0) && (
                    <Text type="danger" style={{ fontSize: 12 }}>
                      Errors: {latest.network.rxErrors + latest.network.txErrors}
                    </Text>
                  )}
                </div>
              )}
              {latest.perf && isNum(latest.perf.diskReadMs) && (
                <div>
                  <Text type="secondary" style={{ fontSize: 12 }}>{translate('disk_io')}</Text>
                  <div className="spm-num" style={{ fontWeight: 600 }}>
                    R {latest.perf.diskReadMs.toFixed(1)}ms · W {latest.perf.diskWriteMs?.toFixed(1)}ms · Q{' '}
                    {latest.perf.diskQueue?.toFixed(2)}
                  </div>
                  <Text type="secondary" style={{ fontSize: 12 }}>
                    Busy {latest.perf.diskBusy ?? '-'}% · CPU queue {latest.perf.cpuQueue ?? '-'} · TCP{' '}
                    {latest.perf.tcpEstablished ?? '-'}
                  </Text>
                </div>
              )}
              {latest.perf && Array.isArray(latest.perf.loadAvg) && (
                <div>
                  <Text type="secondary" style={{ fontSize: 12 }}>Load average</Text>
                  <div className="spm-num" style={{ fontWeight: 600 }}>{latest.perf.loadAvg.join(' / ')}</div>
                </div>
              )}
              {Array.isArray(latest.services) && latest.services.length > 0 && (
                <div>
                  <Text type="secondary" style={{ fontSize: 12 }}>{translate('services')}</Text>
                  <div>
                    {latest.services.map((sv) => (
                      <Tag key={sv.name} color={sv.running ? 'green' : 'red'} style={{ marginTop: 2 }}>
                        {sv.name}
                      </Tag>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* ---------- CPU & RAM theo thời gian ---------- */}
        <div style={panel}>
          {sectionTitle(
            translate('char_column_process_server'),
            <Space size={16} wrap>
              <Legend series={cpuMemSeries} />
              {reportAvailable && (
              <Segmented
                size="small"
                value={range}
                onChange={setRange}
                options={Object.keys(RANGES).map((k) => ({ value: k, label: RANGES[k].label }))}
              />
              )}
            </Space>
          )}
          <Spin spinning={reportLoading}>
            <LineChart id="spm-cpumem" series={cpuMemSeries} />
          </Spin>
        </div>

        {/* ---------- Độ trễ đĩa & mạng (server-agent v2) ---------- */}
        {(latencySeries || networkSeries) && (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(420px, 1fr))', gap: 16 }}>
            {latencySeries && (
              <div style={panel}>
                {sectionTitle(translate('disk_latency'), <Legend series={latencySeries} />)}
                <LineChart id="spm-latency" series={latencySeries} height={200} max="auto" format={(v) => `${v.toFixed(1)} ms`} />
              </div>
            )}
            {networkSeries && (
              <div style={panel}>
                {sectionTitle(translate('network'), <Legend series={networkSeries} />)}
                <LineChart id="spm-net" series={networkSeries} height={200} max="auto" format={formatRate} />
              </div>
            )}
          </div>
        )}

        {/* ---------- Disk ---------- */}
        {diskCards.length > 0 && (
          <div style={panel}>
            {sectionTitle(
              'Disk usage',
              <Text type="secondary" style={{ fontSize: 12 }}>
                <HddOutlined />{' '}
                {report && report.length
                  ? `change over ${RANGES[range].label}`
                  : `change over the ${chrono.length} records shown`}
              </Text>
            )}
            <div className="spm-grid-disk">
              {diskCards.map((d) => {
                const color = levelColor(d.pct, token);
                return (
                  <div
                    key={d.index}
                    style={{
                      border: `1px solid ${token.colorBorderSecondary}`,
                      borderRadius: 10,
                      padding: 14,
                      background: token.colorFillQuaternary,
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
                      <Text strong style={{ fontSize: 15 }}>
                        <HddOutlined style={{ marginRight: 6, color: token.colorTextTertiary }} />
                        {d.mount}
                      </Text>
                      <span className="spm-num" style={{ fontSize: 20, fontWeight: 600, color }}>
                        {d.pct < 1 ? d.pct.toFixed(1) : d.pct.toFixed(0)}%
                      </span>
                    </div>

                    <div
                      style={{
                        height: 6,
                        borderRadius: 3,
                        background: token.colorFillSecondary,
                        margin: '10px 0 8px',
                        overflow: 'hidden',
                      }}
                    >
                      <div style={{ width: `${Math.max(d.pct, 0.5)}%`, height: '100%', background: color }} />
                    </div>

                    <div className="spm-num" style={{ fontSize: 12, color: token.colorTextSecondary }}>
                      {formatSizeUnits(d.used)} / {formatSizeUnits(d.total)}
                      <span style={{ float: 'right' }}>
                        {translate('free')}: {formatSizeUnits(d.free)}
                      </span>
                    </div>

                    <div style={{ margin: '10px 0 6px' }}>
                      <Sparkline points={d.points} color={color} />
                    </div>

                    {d.delta !== null && (
                      <Tag
                        color={d.delta > 0 ? 'green' : d.delta < 0 ? 'red' : 'default'}
                        style={{ marginInlineEnd: 0 }}
                      >
                        {d.delta > 0 && <ArrowUpOutlined />}
                        {d.delta < 0 && <ArrowDownOutlined />} {formatSizeUnits(Math.abs(d.delta))}
                      </Tag>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* ---------- Bảng lịch sử (giữ nguyên cột & định dạng) ---------- */}
        <div style={{ ...panel, padding: 12 }}>
          <ProTable
            bordered={true}
            columns={columns}
            dataSource={dataSource}
            request={handelDataTableLoad}
            rowKey="_id"
            expandable={{
              rowExpandable: (r) => !!(r.topProcesses || r.services || r.network || r.perf),
              expandedRowRender: (r) => <SnapshotDetail record={r} translate={translate} />,
            }}
            size="small"
            scroll={{ x: 'max-content' }}
            pagination={{
              ...pagination,
              pageSizeOptions: ['10', '20', '50', '100', '1000'],
              showSizeChanger: true,
            }}
            filter={false}
            search={false}
            loading={listIsLoading}
          />
        </div>
      </div>
    </Modal>
  );
}