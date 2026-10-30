import { useEffect, useRef, useState } from 'react';
import { Empty, Space, theme } from 'antd';

const isNum = (v) => typeof v === 'number' && !Number.isNaN(v);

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

// Làm tròn trục Y lên mốc dễ đọc: 1, 2, 5 x 10^n
function niceMax(v) {
  if (!v || v <= 0) return 1;
  const p = Math.pow(10, Math.floor(Math.log10(v)));
  const f = v / p;
  return (f <= 1 ? 1 : f <= 2 ? 2 : f <= 5 ? 5 : 10) * p;
}

// max: giá trị trục Y tối đa (mặc định 100 cho %, 'auto' = theo dữ liệu); format: định dạng giá trị.
// Điểm có v = null (bản ghi cũ chưa có chỉ số) được bỏ qua, đường bị ngắt tại đó.
export default function LineChart({ id, series, height = 260, max = 100, format = (v) => `${v.toFixed(1)}%` }) {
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

/** Chú thích series (đường nét đứt hiển thị dạng gạch ngang) */
export function Legend({ series }) {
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
