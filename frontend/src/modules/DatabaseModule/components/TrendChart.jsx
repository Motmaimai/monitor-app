import { useRef, useState } from 'react';
import { Empty, theme } from 'antd';

function niceMax(v) {
  if (!v || v <= 0) return 1;
  const p = Math.pow(10, Math.floor(Math.log10(v)));
  const f = v / p;
  return (f <= 1 ? 1 : f <= 2 ? 2 : f <= 2.5 ? 2.5 : f <= 5 ? 5 : 10) * p;
}

/**
 * Biểu đồ xu hướng (SVG, nhẹ, theo theme). points: [{ label, value }]
 * mode: 'area' (giá trị tuyệt đối) | 'bars' (thay đổi +/- theo ngày)
 * zeroBased=false: trục Y bắt đầu gần giá trị nhỏ nhất (nhìn rõ xu hướng tăng của dung lượng lớn)
 */
export default function TrendChart({ points, format, mode = 'area', height = 200, zeroBased = false, color }) {
  const { token } = theme.useToken();
  const ref = useRef(null);
  const [hover, setHover] = useState(null);
  const vals = (points || []).map((p) => p.value).filter((v) => v != null);
  if (!vals.length) return <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} />;

  const W = 1000;
  const H = height;
  const m = { t: 10, b: 22, l: 0, r: 0 };
  const n = points.length;
  const stroke = color || token.colorPrimary;

  let lo;
  let hi;
  if (mode === 'bars') {
    const a = Math.max(...vals.map(Math.abs), 1);
    hi = niceMax(a);
    lo = Math.min(...vals) < 0 ? -hi : 0;
  } else {
    const max = Math.max(...vals);
    const min = Math.min(...vals);
    if (zeroBased) {
      lo = 0;
      hi = niceMax(max * 1.02);
    } else {
      // Bám theo khoảng giá trị thực để thấy rõ xu hướng (dung lượng lớn tăng chậm)
      const pad = (max - min) * 0.15 || max * 0.01 || 1;
      lo = Math.max(0, min - pad);
      hi = max + pad;
    }
  }
  const x = (i) => (n <= 1 ? W / 2 : (i / (n - 1)) * W);
  const y = (v) => m.t + (1 - (v - lo) / (hi - lo)) * (H - m.t - m.b);
  const bw = Math.max(1, (W / n) * 0.7);

  let line = '';
  let pen = false;
  points.forEach((p, i) => {
    if (p.value == null) {
      pen = false;
      return;
    }
    line += `${pen ? 'L' : 'M'}${x(i).toFixed(1)},${y(p.value).toFixed(1)}`;
    pen = true;
  });
  const area = mode === 'area' && !points.some((p) => p.value == null) ? `${line} L${x(n - 1)},${y(lo)} L${x(0)},${y(lo)} Z` : null;

  const onMove = (e) => {
    const rect = ref.current.getBoundingClientRect();
    const i = Math.round(((e.clientX - rect.left) / rect.width) * (n - 1));
    const idx = Math.min(n - 1, Math.max(0, i));
    setHover({ i: idx, left: n <= 1 ? rect.width / 2 : (idx / (n - 1)) * rect.width, width: rect.width });
  };

  const ticks = n > 1 ? [0, Math.floor((n - 1) / 2), n - 1] : [0];
  const hp = hover ? points[hover.i] : null;

  return (
    <div className="db-chart" ref={ref} onMouseMove={onMove} onMouseLeave={() => setHover(null)}>
      <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" width="100%" height={H}>
        {[0, 0.5, 1].map((f) => {
          const v = lo + (hi - lo) * f;
          return (
            <line key={f} x1="0" x2={W} y1={y(v)} y2={y(v)} stroke={token.colorBorderSecondary} strokeDasharray={f ? '4 4' : '0'} vectorEffect="non-scaling-stroke" />
          );
        })}
        {mode === 'bars' ? (
          <>
            {lo < 0 && <line x1="0" x2={W} y1={y(0)} y2={y(0)} stroke={token.colorTextQuaternary} vectorEffect="non-scaling-stroke" />}
            {points.map((p, i) =>
              p.value == null ? null : (
                <rect
                  key={i}
                  x={x(i) - bw / 2}
                  y={p.value >= 0 ? y(p.value) : y(0)}
                  width={bw}
                  height={Math.max(1, Math.abs(y(p.value) - y(0)))}
                  fill={p.value >= 0 ? stroke : token.colorError}
                  opacity={hover && hover.i !== i ? 0.55 : 1}
                />
              )
            )}
          </>
        ) : (
          <>
            {area && <path d={area} fill={stroke} opacity="0.12" />}
            <path d={line} fill="none" stroke={stroke} strokeWidth="2" vectorEffect="non-scaling-stroke" />
          </>
        )}
      </svg>
      <span className="db-chart-y" style={{ color: token.colorTextTertiary }}>
        {format(hi)}
      </span>
      {mode === 'area' && lo > 0 && (
        <span className="db-chart-y is-bottom" style={{ color: token.colorTextTertiary }}>
          {format(lo)}
        </span>
      )}
      <div className="db-chart-x" style={{ color: token.colorTextTertiary }}>
        {ticks.map((i) => (
          <span key={i}>{points[i].label}</span>
        ))}
      </div>
      {hp && (
        <>
          <span className="db-chart-cursor" style={{ left: hover.left, background: token.colorTextQuaternary }} />
          <span
            className="db-chart-tip"
            style={{ left: Math.min(hover.left + 10, hover.width - 170), background: token.colorBgElevated, boxShadow: token.boxShadowSecondary }}
          >
            <span style={{ color: token.colorTextSecondary }}>{hp.label}</span>
            <b>{hp.value == null ? '—' : format(hp.value)}</b>
            {hp.extra}
          </span>
        </>
      )}
    </div>
  );
}
