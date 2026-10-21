import { useEffect, useMemo, useRef, useState } from 'react';
import { Button, Empty, Modal, Space, Table, Tag, Typography, theme } from 'antd';
import useLanguage from '@/locale/useLanguage';
import { useMonitorContext } from '@/context/monitor';
import { useDispatch, useSelector } from 'react-redux';
import { monitor } from '@/redux/monitor/actions';
import { selectListItems } from '@/redux/monitor/selectors';
import { formatDatetime, formatSizeUnits } from '@/utils/helpers';
import './style.css';
import {
  ArrowDownOutlined,
  ArrowUpOutlined,
  DatabaseOutlined,
  DownloadOutlined,
} from '@ant-design/icons';
import { Excel } from 'antd-table-saveas-excel';

const { Text } = Typography;

/* =====================================================================
 * Helpers
 * ===================================================================== */
const kb = (v) => formatSizeUnits((v || 0) * 1024); // usedSpace / totalSpace đang tính theo KB
const compact = (n) =>
  new Intl.NumberFormat('en', { notation: 'compact', maximumFractionDigits: 2 }).format(n || 0);
const shortDate = (iso) => {
  const d = new Date(iso);
  return `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}`;
};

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

// Trục Y "đẹp": không ép bắt đầu từ 0 để thấy rõ xu hướng, có đệm hai đầu
function niceRange(values) {
  let lo = Math.min(...values);
  let hi = Math.max(...values);
  if (lo === hi) {
    const pad = Math.abs(hi) * 0.01 || 1;
    return [lo - pad, hi + pad];
  }
  const pad = (hi - lo) * 0.15;
  return [lo - pad, hi + pad];
}

/* =====================================================================
 * Charts (SVG thuần)
 * ===================================================================== */
function Tip({ children, style }) {
  const { token } = theme.useToken();
  return (
    <div
      style={{
        position: 'absolute',
        top: 8,
        pointerEvents: 'none',
        padding: '8px 12px',
        borderRadius: 8,
        background: token.colorBgElevated,
        boxShadow: token.boxShadowSecondary,
        fontSize: 12,
        zIndex: 2,
        whiteSpace: 'nowrap',
        ...style,
      }}
    >
      {children}
    </div>
  );
}

// points: [{ label, axis, v }], tooltip(i) => [[key, value], ...]
function AreaChart({ id, points, color, yFormat, tooltip, height = 240 }) {
  const { token } = theme.useToken();
  const [ref, width] = useWidth();
  const [hover, setHover] = useState(null);
  const n = points.length;

  if (n === 0) {
    return (
      <div ref={ref}>
        <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="No data" />
      </div>
    );
  }

  const m = { t: 12, r: 16, b: 28, l: 64 };
  const iw = width - m.l - m.r;
  const ih = height - m.t - m.b;
  const [lo, hi] = niceRange(points.map((p) => p.v));
  const x = (i) => (n <= 1 ? m.l + iw / 2 : m.l + (i / (n - 1)) * iw);
  const y = (v) => m.t + ih - ((v - lo) / (hi - lo)) * ih;

  const line = points.map((p, i) => `${i === 0 ? 'M' : 'L'}${x(i)},${y(p.v)}`).join(' ');
  const area = `${line} L${x(n - 1)},${m.t + ih} L${x(0)},${m.t + ih} Z`;
  const gridVals = Array.from({ length: 5 }, (_, k) => lo + ((hi - lo) * k) / 4);

  const tickCount = Math.min(n, Math.max(2, Math.floor(iw / 70)));
  const ticks = Array.from({ length: tickCount }, (_, k) =>
    tickCount === 1 ? 0 : Math.round((k / (tickCount - 1)) * (n - 1))
  );

  const onMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const idx = Math.round(((e.clientX - rect.left - m.l) / (iw || 1)) * (n - 1));
    setHover(Math.min(Math.max(idx, 0), n - 1));
  };

  return (
    <div ref={ref} style={{ position: 'relative' }}>
      <svg width={width} height={height} onMouseMove={onMove} onMouseLeave={() => setHover(null)}>
        <defs>
          <linearGradient id={`${id}-g`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={color} stopOpacity="0.25" />
            <stop offset="100%" stopColor={color} stopOpacity="0" />
          </linearGradient>
        </defs>

        {gridVals.map((g, k) => (
          <g key={k}>
            <line
              x1={m.l}
              x2={width - m.r}
              y1={y(g)}
              y2={y(g)}
              stroke={token.colorBorderSecondary}
              strokeDasharray={k === 0 ? '0' : '3 4'}
            />
            <text x={m.l - 8} y={y(g) + 4} textAnchor="end" fontSize="11" fill={token.colorTextTertiary}>
              {yFormat(g)}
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
            {points[i].axis}
          </text>
        ))}

        {n > 1 && <path d={area} fill={`url(#${id}-g)`} />}
        <path d={line} fill="none" stroke={color} strokeWidth="2.2" strokeLinejoin="round" strokeLinecap="round" />
        {points.map((p, i) => (
          <circle key={i} cx={x(i)} cy={y(p.v)} r="2.5" fill={color} />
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
            <circle
              cx={x(hover)}
              cy={y(points[hover].v)}
              r="5"
              fill={token.colorBgContainer}
              stroke={color}
              strokeWidth="2.5"
            />
          </g>
        )}
      </svg>

      {hover !== null && (
        <Tip
          style={
            x(hover) > width * 0.6
              ? { right: width - x(hover) + 12 }
              : { left: x(hover) + 12 }
          }
        >
          <div style={{ color: token.colorTextSecondary, marginBottom: 4 }}>{points[hover].label}</div>
          {tooltip(hover).map(([k, v]) => (
            <div key={k} style={{ display: 'flex', justifyContent: 'space-between', gap: 16 }}>
              <span>{k}</span>
              <b className="tim-num">{v}</b>
            </div>
          ))}
        </Tip>
      )}
    </div>
  );
}

// Cột tăng trưởng theo ngày: dương = tăng, âm = giải phóng dung lượng
function GrowthBars({ points, yFormat, height = 200 }) {
  const { token } = theme.useToken();
  const [ref, width] = useWidth();
  const [hover, setHover] = useState(null);
  const n = points.length;

  if (n === 0) {
    return (
      <div ref={ref}>
        <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="Need at least 2 records to compute daily growth" />
      </div>
    );
  }

  const m = { t: 12, r: 16, b: 28, l: 64 };
  const iw = width - m.l - m.r;
  const ih = height - m.t - m.b;
  const hi = Math.max(0, ...points.map((p) => p.v));
  const lo = Math.min(0, ...points.map((p) => p.v));
  const span = hi - lo || 1;
  const y = (v) => m.t + ih - ((v - lo) / span) * ih;
  const slot = iw / n;
  const bw = Math.min(slot * 0.62, 56);
  const maxV = Math.max(...points.map((p) => p.v));
  const gridVals = Array.from({ length: 4 }, (_, k) => lo + (span * k) / 3);

  return (
    <div ref={ref} style={{ position: 'relative' }}>
      <svg width={width} height={height} onMouseLeave={() => setHover(null)}>
        {gridVals.map((g, k) => (
          <g key={k}>
            <line
              x1={m.l}
              x2={width - m.r}
              y1={y(g)}
              y2={y(g)}
              stroke={token.colorBorderSecondary}
              strokeDasharray={k === 0 ? '0' : '3 4'}
            />
            <text x={m.l - 8} y={y(g) + 4} textAnchor="end" fontSize="11" fill={token.colorTextTertiary}>
              {yFormat(g)}
            </text>
          </g>
        ))}
        {lo < 0 && <line x1={m.l} x2={width - m.r} y1={y(0)} y2={y(0)} stroke={token.colorTextQuaternary} />}

        {points.map((p, i) => {
          const cx = m.l + slot * i + slot / 2;
          const top = Math.min(y(p.v), y(0));
          const h = Math.max(Math.abs(y(p.v) - y(0)), 2);
          const fill = p.v < 0 ? token.colorSuccess : p.v === maxV ? token.colorError : token.colorPrimary;
          return (
            <g key={i} onMouseEnter={() => setHover(i)}>
              <rect x={m.l + slot * i} y={m.t} width={slot} height={ih} fill="transparent" />
              <rect
                x={cx - bw / 2}
                y={top}
                width={bw}
                height={h}
                rx="4"
                fill={fill}
                opacity={hover === null || hover === i ? 1 : 0.45}
              />
              <text x={cx} y={height - 8} textAnchor="middle" fontSize="11" fill={token.colorTextTertiary}>
                {p.axis}
              </text>
            </g>
          );
        })}
      </svg>

      {hover !== null && (
        <Tip
          style={
            m.l + slot * hover + slot / 2 > width * 0.6
              ? { right: width - (m.l + slot * hover) + 8 }
              : { left: m.l + slot * (hover + 1) + 8 }
          }
        >
          <div style={{ color: token.colorTextSecondary, marginBottom: 4 }}>{points[hover].label}</div>
          <b className="tim-num">
            {points[hover].v >= 0 ? '+' : '-'}
            {kb(Math.abs(points[hover].v))}
          </b>
        </Tip>
      )}
    </div>
  );
}

/* =====================================================================
 * Modal
 * ===================================================================== */
export default function TableInfoModal({ tableName }) {
  const entity = 'table-history';
  const translate = useLanguage();
  const dispatch = useDispatch();
  const { token } = theme.useToken();
  const { state, monitorContextAction } = useMonitorContext();
  const { result, isLoading } = useSelector(selectListItems);
  const { pagination, items: dataSource } = result;

  const { tableInfoModal } = state;
  const { modalTableInfo } = monitorContextAction;

  const columns = [
    {
      title: translate('created'),
      dataIndex: 'created',
      key: 'created',
      render: (text) => {
        return formatDatetime(text);
      },
    },
    {
      title: translate('table_name'),
      dataIndex: 'name',
      key: 'name',
    },
    {
      title: translate('numberRow'),
      dataIndex: 'numberRow',
      key: 'numberRow',
      render: (text) => {
        return text.toFixed(0);
      },
    },
    {
      title: translate('totalSpace'),
      dataIndex: 'totalSpace',
      key: 'totalSpace',
      render: (text) => {
        return formatSizeUnits(text * 1024);
      },
    },
    {
      title: translate('usedSpace'),
      dataIndex: 'usedSpace',
      key: 'usedSpace',
      render: (text) => {
        return formatSizeUnits(text * 1024);
      },
    },
    {
      title: translate('status'),
      dataIndex: 'status',
      key: 'hide',
      width: 100,
      render: (_, record, i) => {
        let status = 'up';
        let after = record;
        let between = 0;
        if (i < dataSource.length - 1) {
          let before = dataSource[i + 1];
          if (after.usedSpace < before.usedSpace) {
            status = 'down';
          }
          between = (after.usedSpace - before.usedSpace) * 1024;
        }

        return status === 'up' ? (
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
    {
      title: translate('status'),
      dataIndex: 'status',
      key: 'statusText',
      hidden: true,
      render: (_, record, i) => {
        let status = 'up';
        let between = 0;
        if (i < dataSource.length - 1) {
          let before = dataSource[i + 1];
          if (record.usedSpace < before.usedSpace) status = 'down';
          between = (record.usedSpace - before.usedSpace) * 1024;
        }
        // Trả về text thuần, KHÔNG có HTML/Tag/Icon
        return `${status === 'up' ? '+' : '-'}${formatSizeUnits(Math.abs(between))}`;
      },
    },
  ];

  /* ---------- Dữ liệu cho biểu đồ (dataSource sắp xếp mới -> cũ) ---------- */
  const chrono = useMemo(() => [...(dataSource || [])].reverse(), [dataSource]);
  const latest = dataSource?.[0];

  const usedPoints = useMemo(
    () => chrono.map((e) => ({ label: formatDatetime(e.created), axis: shortDate(e.created), v: e.usedSpace || 0 })),
    [chrono]
  );
  const rowPoints = useMemo(
    () => chrono.map((e) => ({ label: formatDatetime(e.created), axis: shortDate(e.created), v: e.numberRow || 0 })),
    [chrono]
  );
  const growthPoints = useMemo(
    () =>
      chrono.slice(1).map((e, i) => ({
        label: formatDatetime(e.created),
        axis: shortDate(e.created),
        v: (e.usedSpace || 0) - (chrono[i].usedSpace || 0),
      })),
    [chrono]
  );

  const stats = useMemo(() => {
    if (!chrono.length) return null;
    const first = chrono[0];
    const last = chrono[chrono.length - 1];
    const days = Math.max(chrono.length - 1, 1);
    const growth = (last.usedSpace || 0) - (first.usedSpace || 0);
    const peak = growthPoints.reduce((p, g) => (!p || g.v > p.v ? g : p), null);
    return {
      growth,
      avg: growth / days,
      rowDelta: (last.numberRow || 0) - (first.numberRow || 0),
      peak,
      pct: last.totalSpace ? ((last.usedSpace || 0) / last.totalSpace) * 100 : 0,
      span: `${shortDate(first.created)} → ${shortDate(last.created)}`,
    };
  }, [chrono, growthPoints]);

  /* ---------- Logic cũ giữ nguyên ---------- */
  const handelExportExcel = () => {
    let columnExcel = columns.filter(function (element) {
      return element.key != 'hide' && element.key != 'action';
    });

    const excel = new Excel();
    excel
      .addSheet(`${entity}`)
      .addColumns(columnExcel)
      .addDataSource(dataSource, {
        str2Percent: true,
      })
      .saveAs(`${entity}.xlsx`);
  };

  const handleOk = () => {
    modalTableInfo.close();
  };

  const handleCancel = () => {
    modalTableInfo.close();
  };

  const handelDataTableLoad = (pagination) => {
    const options = {
      page: pagination.current || 1,
      items: pagination.pageSize || 10,
      name: tableName,
    };
    dispatch(monitor.list({ entity, options }));
  };

  useEffect(() => {
    if (tableName) {
      const options = {
        name: tableName,
      };
      dispatch(monitor.list({ entity, options }));
    }
  }, [tableName]);

  /* ---------- UI ---------- */
  const panel = {
    border: `1px solid ${token.colorBorderSecondary}`,
    borderRadius: 12,
    padding: 20,
    background: token.colorBgContainer,
  };
  const kpiPanel = { ...panel, padding: 16 };
  const sign = (n) => (n >= 0 ? '+' : '-');

  const sectionTitle = (title, sub) => (
    <div style={{ marginBottom: 12 }}>
      <Text strong style={{ fontSize: 16 }}>
        {title}
      </Text>
      {sub && (
        <div>
          <Text type="secondary" style={{ fontSize: 12 }}>
            {sub}
          </Text>
        </div>
      )}
    </div>
  );

  return (
    <Modal
      title={
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            paddingRight: '30px', // Thêm khoảng cách ở đây để không bị đè vào dấu X
          }}
        >
          <Space>
            <DatabaseOutlined />
            <span>{translate('table_info_modal')}</span>
            {tableName && <Tag color="blue">{tableName}</Tag>}
          </Space>
          <Button key="export" onClick={handelExportExcel} icon={<DownloadOutlined />} type="primary">
            {translate('export_excel')}
          </Button>
        </div>
      }
      open={tableInfoModal?.isOpen}
      onOk={handleOk}
      onCancel={handleCancel}
      width={1500}
      styles={{ body: { background: token.colorBgLayout, padding: 16 } }}
    >
      <style>{`
        .tim-num { font-variant-numeric: tabular-nums; }
        .tim-kpi { display: grid; grid-template-columns: repeat(auto-fit, minmax(250px, 1fr)); gap: 12px; }
        .tim-charts { display: grid; grid-template-columns: repeat(auto-fit, minmax(420px, 1fr)); gap: 16px; }
      `}</style>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        {/* ---------- KPI ---------- */}
        {stats && (
          <div className="tim-kpi">
            <div style={kpiPanel}>
              <Text type="secondary" style={{ fontSize: 12 }}>
                {translate('usedSpace')}
              </Text>
              <div className="tim-num" style={{ fontSize: 26, fontWeight: 600, lineHeight: 1.3 }}>
                {kb(latest?.usedSpace)}
              </div>
              <div
                style={{
                  height: 6,
                  borderRadius: 3,
                  background: token.colorFillSecondary,
                  margin: '6px 0',
                  overflow: 'hidden',
                }}
              >
                <div style={{ width: `${Math.min(stats.pct, 100)}%`, height: '100%', background: token.colorPrimary }} />
              </div>
              <Text type="secondary" className="tim-num" style={{ fontSize: 12 }}>
                {stats.pct.toFixed(1)}% of {kb(latest?.totalSpace)} allocated
              </Text>
            </div>

            <div style={kpiPanel}>
              <Text type="secondary" style={{ fontSize: 12 }}>
                Growth ({stats.span})
              </Text>
              <div
                className="tim-num"
                style={{
                  fontSize: 26,
                  fontWeight: 600,
                  lineHeight: 1.3,
                  color: stats.growth >= 0 ? token.colorError : token.colorSuccess,
                }}
              >
                {stats.growth >= 0 ? <ArrowUpOutlined /> : <ArrowDownOutlined />} {kb(Math.abs(stats.growth))}
              </div>
              <Text type="secondary" className="tim-num" style={{ fontSize: 12 }}>
                avg {sign(stats.avg)}
                {kb(Math.abs(stats.avg))} / day
              </Text>
            </div>

            <div style={kpiPanel}>
              <Text type="secondary" style={{ fontSize: 12 }}>
                Peak day
              </Text>
              <div className="tim-num" style={{ fontSize: 26, fontWeight: 600, lineHeight: 1.3 }}>
                {stats.peak ? `${sign(stats.peak.v)}${kb(Math.abs(stats.peak.v))}` : '-'}
              </div>
              <Text type="secondary" className="tim-num" style={{ fontSize: 12 }}>
                {stats.peak ? stats.peak.axis : 'not enough data'}
              </Text>
            </div>

            <div style={kpiPanel}>
              <Text type="secondary" style={{ fontSize: 12 }}>
                {translate('numberRow')}
              </Text>
              <div className="tim-num" style={{ fontSize: 26, fontWeight: 600, lineHeight: 1.3 }}>
                {compact(latest?.numberRow)}
              </div>
              <Text type="secondary" className="tim-num" style={{ fontSize: 12 }}>
                {sign(stats.rowDelta)}
                {compact(Math.abs(stats.rowDelta))} rows in this period
              </Text>
            </div>
          </div>
        )}

        {/* ---------- Biểu đồ ---------- */}
        <div className="tim-charts">
          <div style={panel}>
            {sectionTitle(translate('usedSpace'), 'Used space over time')}
            <AreaChart
              id="tim-used"
              points={usedPoints}
              color={token.colorPrimary}
              yFormat={(v) => kb(v)}
              tooltip={(i) => {
                const rec = chrono[i];
                const prev = chrono[i - 1];
                const rows = [
                  [translate('usedSpace'), kb(rec.usedSpace)],
                  [translate('totalSpace'), kb(rec.totalSpace)],
                ];
                if (prev) {
                  const d = (rec.usedSpace || 0) - (prev.usedSpace || 0);
                  rows.push(['Change', `${sign(d)}${kb(Math.abs(d))}`]);
                }
                return rows;
              }}
            />
          </div>

          <div style={panel}>
            {sectionTitle(translate('char_number_row'), 'Row count over time')}
            <AreaChart
              id="tim-rows"
              points={rowPoints}
              color="#13a8a8"
              yFormat={(v) => compact(v)}
              tooltip={(i) => {
                const rec = chrono[i];
                const prev = chrono[i - 1];
                const rows = [[translate('numberRow'), (rec.numberRow || 0).toLocaleString()]];
                if (prev) {
                  const d = (rec.numberRow || 0) - (prev.numberRow || 0);
                  rows.push(['Change', `${sign(d)}${Math.abs(d).toLocaleString()}`]);
                }
                return rows;
              }}
            />
          </div>
        </div>

        <div style={panel}>
          {sectionTitle(
            'Daily growth',
            'Change in used space versus the previous record. Red marks the peak day, green means space was freed.'
          )}
          <GrowthBars
            points={growthPoints}
            yFormat={(v) => `${v < 0 ? '-' : ''}${kb(Math.abs(v))}`}
          />
        </div>

        {/* ---------- Bảng (giữ nguyên cột) ---------- */}
        <div style={{ ...panel, padding: 12 }}>
          <Table
            size="small"
            rowKey="_id"
            dataSource={dataSource}
            columns={columns}
            loading={isLoading}
            onChange={handelDataTableLoad}
            pagination={{
              ...pagination,
              pageSizeOptions: ['10', '100', '1000'],
              showSizeChanger: true,
            }}
          />
        </div>
      </div>
    </Modal>
  );
}