import { formatPercent, formatTime } from '@/utils/helpers';
import { Card } from 'antd';
import { useMemo, useRef, useState } from 'react';

/**
 * Biểu đồ tỉ lệ online 1 tiếng gần nhất.
 * Tự vẽ bằng SVG (không phụ thuộc phiên bản @ant-design/plots) và
 * TỰ PHÓNG TRỤC Y quanh dữ liệu — 99.6% trên thang 0–100 chỉ là 1 đường phẳng, không đọc được gì.
 */
const W = 600;
const H = 200;
const PAD = { l: 44, r: 12, t: 12, b: 24 };

export function UptimeTrend({ data = [] }) {
  const ref = useRef(null);
  const [hover, setHover] = useState(null);

  const chart = useMemo(() => {
    if (data.length === 0) return null;
    const vals = data.map((d) => d.percentage);
    const lo = Math.min(...vals);
    // trục Y: từ (min - đệm) tới 100, tối thiểu dải 1%
    const yMin = Math.max(0, Math.min(lo - Math.max((100 - lo) * 0.5, 0.2), 99));
    const yMax = 100;
    const t0 = data[0].time.getTime();
    const t1 = Math.max(data[data.length - 1].time.getTime(), t0 + 60e3);
    const x = (t) => PAD.l + ((t - t0) / (t1 - t0)) * (W - PAD.l - PAD.r);
    const y = (v) => PAD.t + (1 - (v - yMin) / (yMax - yMin)) * (H - PAD.t - PAD.b);

    const pts = data.map((d) => [x(d.time.getTime()), y(d.percentage)]);
    // dạng bậc thang: trạng thái giữ nguyên cho tới lần đo tiếp theo
    let line = `M${pts[0][0]},${pts[0][1]}`;
    for (let i = 1; i < pts.length; i += 1) line += ` H${pts[i][0]} V${pts[i][1]}`;
    if (pts.length === 1) line += ` H${W - PAD.r}`;
    const area = `${line} V${H - PAD.b} H${pts[0][0]} Z`;

    const ticks = [yMin, (yMin + yMax) / 2, yMax];
    const xTicks = [t0, (t0 + t1) / 2, t1];
    return { x, y, line, area, ticks, xTicks, t0, t1, pts };
  }, [data]);

  const onMove = (e) => {
    if (!chart || !ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const px = ((e.clientX - rect.left) / rect.width) * W;
    let best = 0;
    chart.pts.forEach((p, i) => {
      if (Math.abs(p[0] - px) < Math.abs(chart.pts[best][0] - px)) best = i;
    });
    setHover(best);
  };

  const h = hover != null ? data[hover] : null;
  const last = data[data.length - 1];

  return (
    <Card
      title="Tỉ lệ online · 1 giờ gần nhất"
      extra={
        last && (
          <span style={{ fontVariantNumeric: 'tabular-nums' }}>
            {h ? `${formatTime(h.time)} · ` : ''}
            <b>{formatPercent((h || last).percentage)}%</b>
            {(h || last).offline > 0 && <span style={{ color: '#f5222d' }}> · {(h || last).offline} offline</span>}
          </span>
        )
      }
    >
      {!chart ? (
        <div className="kpi-sub" style={{ textAlign: 'center', padding: 60 }}>Đang thu thập dữ liệu…</div>
      ) : (
        <svg
          ref={ref}
          viewBox={`0 0 ${W} ${H}`}
          width="100%"
          style={{ display: 'block' }}
          onMouseMove={onMove}
          onMouseLeave={() => setHover(null)}
        >
          <defs>
            <linearGradient id="uptimeFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#1677ff" stopOpacity="0.35" />
              <stop offset="100%" stopColor="#1677ff" stopOpacity="0.02" />
            </linearGradient>
          </defs>

          {chart.ticks.map((t) => (
            <g key={t}>
              <line x1={PAD.l} x2={W - PAD.r} y1={chart.y(t)} y2={chart.y(t)} stroke="rgba(127,127,127,.2)" strokeDasharray="3 3" />
              <text x={PAD.l - 6} y={chart.y(t) + 4} fontSize="11" textAnchor="end" fill="rgba(127,127,127,.9)">
                {formatPercent(t)}%
              </text>
            </g>
          ))}
          {chart.xTicks.map((t, i) => (
            <text
              key={t}
              x={chart.x(t)}
              y={H - 6}
              fontSize="11"
              fill="rgba(127,127,127,.9)"
              textAnchor={i === 0 ? 'start' : i === 2 ? 'end' : 'middle'}
            >
              {formatTime(t)}
            </text>
          ))}

          <path d={chart.area} fill="url(#uptimeFill)" />
          <path d={chart.line} fill="none" stroke="#1677ff" strokeWidth="2" />

          {hover != null && (
            <g>
              <line
                x1={chart.pts[hover][0]}
                x2={chart.pts[hover][0]}
                y1={PAD.t}
                y2={H - PAD.b}
                stroke="rgba(127,127,127,.5)"
              />
              <circle cx={chart.pts[hover][0]} cy={chart.pts[hover][1]} r="4" fill="#1677ff" stroke="#fff" strokeWidth="1.5" />
            </g>
          )}
        </svg>
      )}
    </Card>
  );
}
