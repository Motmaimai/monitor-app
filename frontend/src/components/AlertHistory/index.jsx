import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Button, Collapse, Segmented, Switch, Table, Tooltip, Typography, theme } from 'antd';
import { ReloadOutlined } from '@ant-design/icons';
import { request } from '@/request';
import useLanguage from '@/locale/useLanguage';
import { formatDatetime } from '@/utils/helpers';
import { DeviceStatusBadge, EmptyState, LoadingState } from '@/components/infra';
import './style.css';

const { Text } = Typography;

// Mỗi thiết bị có 1 bản ghi ping/phút (cron taskAlert) -> 1440 bản ghi = 24 giờ
const MAX_SAMPLES = 1440;
const RANGES = {
  '1h': { ms: 3600e3, buckets: 60, label: '1h' },
  '6h': { ms: 6 * 3600e3, buckets: 72, label: '6h' },
  '24h': { ms: 24 * 3600e3, buckets: 96, label: '24h' },
};

const pad = (n) => String(n).padStart(2, '0');
const hhmm = (d) => `${pad(d.getHours())}:${pad(d.getMinutes())}`;

function fmtDuration(ms) {
  const m = Math.max(1, Math.round(ms / 60000));
  if (m < 60) return `${m}m`;
  const h = Math.floor(m / 60);
  return m % 60 ? `${h}h ${m % 60}m` : `${h}h`;
}

function percentile(sorted, p) {
  if (!sorted.length) return null;
  return sorted[Math.min(sorted.length - 1, Math.floor((p / 100) * sorted.length))];
}

/** Gộp các mẫu lỗi liên tiếp thành sự cố: { from, to, count } (mẫu tăng dần theo thời gian) */
function toIncidents(samples) {
  const out = [];
  let cur = null;
  samples.forEach((s, i) => {
    if (!s.ok) {
      if (!cur) cur = { from: s.t, to: s.t, count: 0, ongoing: false };
      cur.to = s.t;
      cur.count++;
      if (i === samples.length - 1) {
        cur.ongoing = true;
        out.push(cur);
      }
    } else if (cur) {
      cur.to = s.t; // kết thúc khi có mẫu thành công đầu tiên
      out.push(cur);
      cur = null;
    }
  });
  return out.reverse();
}

/** Biểu đồ thời gian phản hồi gọn (SVG), ngắt đường tại mẫu lỗi, đánh dấu lỗi ở đáy. */
function ResponseChart({ samples, from, to }) {
  const { token } = theme.useToken();
  const ref = useRef(null);
  const [hover, setHover] = useState(null);
  const W = 1000;
  const H = 110;
  const top = 8;
  const bottom = 16;
  const oks = samples.filter((s) => s.ok && s.ms != null);
  const max = Math.max(1, ...oks.map((s) => s.ms));
  const yMax = max <= 5 ? 5 : max <= 10 ? 10 : max <= 50 ? Math.ceil(max / 10) * 10 : Math.ceil(max / 50) * 50;
  const span = to - from || 1;
  const x = (t) => ((t - from) / span) * W;
  const y = (v) => top + (1 - v / yMax) * (H - top - bottom);

  let d = '';
  let pen = false;
  samples.forEach((s) => {
    if (s.ok && s.ms != null) {
      d += `${pen ? 'L' : 'M'}${x(s.t).toFixed(1)},${y(s.ms).toFixed(1)}`;
      pen = true;
    } else pen = false;
  });

  const onMove = (e) => {
    const rect = ref.current.getBoundingClientRect();
    const t = from + ((e.clientX - rect.left) / rect.width) * span;
    let best = null;
    samples.forEach((s) => {
      if (!best || Math.abs(s.t - t) < Math.abs(best.t - t)) best = s;
    });
    setHover(best ? { s: best, left: ((best.t - from) / span) * rect.width } : null);
  };

  return (
    <div className="ah-chart" ref={ref} onMouseMove={onMove} onMouseLeave={() => setHover(null)}>
      <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" width="100%" height={H}>
        {[0, 0.5, 1].map((f) => (
          <line
            key={f}
            x1="0"
            x2={W}
            y1={y(yMax * f)}
            y2={y(yMax * f)}
            stroke={token.colorBorderSecondary}
            strokeDasharray={f ? '4 4' : '0'}
            vectorEffect="non-scaling-stroke"
          />
        ))}
        <path d={d} fill="none" stroke={token.colorPrimary} strokeWidth="1.6" vectorEffect="non-scaling-stroke" />
        {samples
          .filter((s) => !s.ok)
          .map((s) => (
            <rect key={s.t} x={x(s.t) - 1.5} y={H - bottom + 3} width="3" height={bottom - 6} fill={token.colorError} />
          ))}
      </svg>
      <span className="ah-chart-y" style={{ color: token.colorTextTertiary }}>
        {yMax} ms
      </span>
      {hover && (
        <>
          <span className="ah-chart-cursor" style={{ left: hover.left, background: token.colorTextQuaternary }} />
          <span
            className="ah-chart-tip"
            style={{
              left: Math.min(hover.left + 8, (ref.current?.clientWidth || 0) - 150),
              background: token.colorBgElevated,
              boxShadow: token.boxShadowSecondary,
            }}
          >
            {formatDatetime(new Date(hover.s.t))}
            <b style={{ color: hover.s.ok ? token.colorText : token.colorError }}>
              {hover.s.ok ? `${hover.s.ms} ms` : 'timeout'}
            </b>
          </span>
        </>
      )}
    </div>
  );
}

/**
 * Lịch sử ping của một IP (bảng Alert, ghi mỗi phút bởi cron cho thiết bị trong danh mục Device bật cảnh báo).
 */
const AlertHistory = ({ ip4 }) => {
  const translate = useLanguage();
  const { token } = theme.useToken();
  const [loading, setLoading] = useState(true);
  const [raw, setRaw] = useState([]);
  const [range, setRange] = useState('24h');
  const [errorsOnly, setErrorsOnly] = useState(false);

  const load = useCallback(() => {
    if (!ip4) return;
    setLoading(true);
    request.get({ entity: `alert/findIp/${ip4}?items=${MAX_SAMPLES}&page=1` }).then((response) => {
      setRaw(Array.isArray(response?.result) ? response.result : []);
      setLoading(false);
    });
  }, [ip4]);

  useEffect(() => {
    load();
  }, [load]);

  // Mẫu tăng dần theo thời gian: { t, ok, ms, output }
  const all = useMemo(
    () =>
      raw
        .map((v) => {
          const ok = v.status ? v.status === 'success' : !!v.ping?.alive;
          const ms = Number(v.ping?.time);
          return { t: new Date(v.created).getTime(), ok, ms: ok && !isNaN(ms) ? Math.round(ms) : null, output: v.ping?.output };
        })
        .sort((a, b) => a.t - b.t),
    [raw]
  );

  const to = all.length ? Math.max(Date.now(), all[all.length - 1].t) : Date.now();
  const from = to - RANGES[range].ms;
  const samples = useMemo(() => all.filter((s) => s.t >= from), [all, from]);

  const stats = useMemo(() => {
    const ok = samples.filter((s) => s.ok);
    const times = ok.map((s) => s.ms).filter((v) => v != null).sort((a, b) => a - b);
    const incidents = toIncidents(samples);
    return {
      availability: samples.length ? (ok.length / samples.length) * 100 : null,
      avg: times.length ? times.reduce((a, b) => a + b, 0) / times.length : null,
      p95: percentile(times, 95),
      max: times.length ? times[times.length - 1] : null,
      incidents,
    };
  }, [samples]);

  const buckets = useMemo(() => {
    const n = RANGES[range].buckets;
    const size = RANGES[range].ms / n;
    const out = Array.from({ length: n }, (_, i) => ({ from: from + i * size, to: from + (i + 1) * size, ok: 0, fail: 0 }));
    samples.forEach((s) => {
      const i = Math.min(n - 1, Math.floor((s.t - from) / size));
      if (i >= 0) out[i][s.ok ? 'ok' : 'fail']++;
    });
    return out;
  }, [samples, range, from]);

  if (loading && !raw.length) return <LoadingState rows={4} />;
  if (!all.length) return <EmptyState description={translate('no_ping_history')} />;

  const last = all[all.length - 1];
  const availColor =
    stats.availability == null
      ? token.colorTextTertiary
      : stats.availability >= 99.9
      ? token.colorSuccess
      : stats.availability >= 99
      ? token.colorWarning
      : token.colorError;
  const bucketColor = (b) =>
    !b.ok && !b.fail ? token.colorFillSecondary : !b.fail ? token.colorSuccess : !b.ok ? token.colorError : token.colorWarning;

  const logRows = [...samples].reverse().filter((s) => !errorsOnly || !s.ok);

  return (
    <div className="ah">
      <div className="ah-toolbar">
        <span className="ah-current">
          <DeviceStatusBadge status={last.ok ? 'online' : 'offline'} time={last.ms} />
          <Text type="secondary" style={{ fontSize: 12 }}>
            {translate('last_check')} {formatDatetime(new Date(last.t))}
          </Text>
        </span>
        <span style={{ display: 'inline-flex', gap: 6 }}>
          <Segmented size="small" value={range} onChange={setRange} options={Object.keys(RANGES)} />
          <Button size="small" icon={<ReloadOutlined />} loading={loading} onClick={load} aria-label="refresh" />
        </span>
      </div>

      <div className="ah-stats" style={{ borderColor: token.colorBorderSecondary }}>
        <div>
          <span>{translate('availability')}</span>
          <b style={{ color: availColor }}>{stats.availability == null ? '—' : `${stats.availability.toFixed(stats.availability === 100 ? 0 : 2)}%`}</b>
        </div>
        <div>
          <span>{translate('avg_response')}</span>
          <b>{stats.avg == null ? '—' : `${stats.avg.toFixed(1)} ms`}</b>
        </div>
        <div>
          <span>P95</span>
          <b>{stats.p95 == null ? '—' : `${stats.p95} ms`}</b>
        </div>
        <div>
          <span>Max</span>
          <b>{stats.max == null ? '—' : `${stats.max} ms`}</b>
        </div>
        <div>
          <span>{translate('outages')}</span>
          <b style={{ color: stats.incidents.length ? token.colorError : undefined }}>{stats.incidents.length}</b>
        </div>
      </div>

      <div>
        <div className="ah-strip">
          {buckets.map((b) => (
            <Tooltip
              key={b.from}
              title={
                <span style={{ fontSize: 12 }}>
                  {hhmm(new Date(b.from))} – {hhmm(new Date(b.to))}
                  <br />
                  {b.ok + b.fail ? `${b.ok}/${b.ok + b.fail} ${translate('successful_pings')}` : translate('no_data')}
                </span>
              }
            >
              <span style={{ background: bucketColor(b) }} />
            </Tooltip>
          ))}
        </div>
        <div className="ah-strip-axis" style={{ color: token.colorTextTertiary }}>
          <span>{hhmm(new Date(from))}</span>
          <span>{translate('now')}</span>
        </div>
      </div>

      <ResponseChart samples={samples} from={from} to={to} />

      {stats.incidents.length > 0 && (
        <div className="ah-incidents">
          <Text type="secondary" className="ah-title">
            {translate('outages')}
          </Text>
          {stats.incidents.slice(0, 5).map((i) => (
            <div key={i.from} className="ah-incident" style={{ borderColor: token.colorErrorBorder, background: token.colorErrorBg }}>
              <span className="infra-num">
                {formatDatetime(new Date(i.from))} → {i.ongoing ? translate('ongoing') : hhmm(new Date(i.to))}
              </span>
              <b style={{ color: token.colorError }}>
                {fmtDuration((i.ongoing ? Date.now() : i.to) - i.from)} · {i.count} {translate('failed_pings')}
              </b>
            </div>
          ))}
          {stats.incidents.length > 5 && (
            <Text type="secondary" style={{ fontSize: 12 }}>
              +{stats.incidents.length - 5}
            </Text>
          )}
        </div>
      )}

      <Collapse
        size="small"
        ghost
        items={[
          {
            key: 'log',
            label: `${translate('raw_log')} (${samples.length})`,
            extra: (
              <span onClick={(e) => e.stopPropagation()} style={{ fontSize: 12 }}>
                {translate('errors_only')} <Switch size="small" checked={errorsOnly} onChange={setErrorsOnly} />
              </span>
            ),
            children: (
              <Table
                size="small"
                className="infra-table"
                rowKey="t"
                dataSource={logRows}
                pagination={{ pageSize: 20, size: 'small', showSizeChanger: false }}
                columns={[
                  {
                    title: translate('status'),
                    width: 120,
                    render: (_, s) => <DeviceStatusBadge status={s.ok ? 'online' : 'offline'} />,
                  },
                  { title: translate('time'), width: 170, render: (_, s) => formatDatetime(new Date(s.t)) },
                  { title: translate('response_time'), align: 'right', render: (_, s) => (s.ms != null ? `${s.ms} ms` : '—') },
                ]}
                expandable={{
                  rowExpandable: (s) => !!s.output,
                  expandedRowRender: (s) => (
                    <pre className="ah-output" style={{ background: token.colorFillTertiary, color: token.colorTextSecondary }}>
                      {s.output}
                    </pre>
                  ),
                }}
              />
            ),
          },
        ]}
      />
    </div>
  );
};

export default AlertHistory;
