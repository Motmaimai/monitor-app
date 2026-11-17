import { useEffect, useMemo, useRef, useState } from 'react';
import { Empty, Space, Typography, theme } from 'antd';
import useLanguage from '@/locale/useLanguage';
import { formatDatetime } from '@/utils/helpers';
import { metricText } from './detailData';
import { chartGeometry } from './trendData';

export default function TelemetryChart({ points, unit, title, fixedDomain, maxGapMs }) {
  const t = useLanguage();
  const { token } = theme.useToken();
  const ref = useRef(null);
  const [width, setWidth] = useState(900);
  const [active, setActive] = useState(null);
  useEffect(() => {
    if (!ref.current || typeof ResizeObserver === 'undefined') return undefined;
    const observer = new ResizeObserver(([entry]) => setWidth(Math.max(320, Math.round(entry.contentRect.width))));
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);
  const geometry = useMemo(() => chartGeometry(points, width, fixedDomain, maxGapMs), [points, width, fixedDomain, maxGapMs]);
  const selected = points[Math.min(active ?? points.length - 1, points.length - 1)];
  return <div className="infra-upschart" ref={ref}>
    <div className="infra-view-toolbar"><Typography.Text strong>{title}</Typography.Text><Space wrap>
      <Typography.Text type="secondary">{selected ? formatDatetime(selected.time) : '—'}</Typography.Text>
      <Typography.Text strong>{selected ? metricText(selected.value, unit, 2) : '—'}</Typography.Text>
    </Space></div>
    {geometry ? <svg width="100%" height="250" viewBox={`0 0 ${width} 250`} role="img" tabIndex={0} aria-label={`${title}. ${t('detail_chart_help')}`}
      onKeyDown={(event) => {
        if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
        event.preventDefault();
        setActive((previous) => event.key === 'Home' ? 0 : event.key === 'End' ? points.length - 1 : Math.max(0, Math.min(points.length - 1, (previous ?? points.length - 1) + (event.key === 'ArrowLeft' ? -1 : 1))));
      }}
      onPointerMove={(event) => {
        const bounds = event.currentTarget.getBoundingClientRect();
        const target = (event.clientX - bounds.left) * width / bounds.width;
        let nearest = 0;
        points.forEach((point, index) => { if (Math.abs(geometry.x(point.time) - target) < Math.abs(geometry.x(points[nearest].time) - target)) nearest = index; });
        setActive(nearest);
      }} onPointerLeave={() => setActive(null)}>
      <title>{title}</title><desc>{t('detail_recorded_samples')}: {points.length}. {t('detail_chart_gaps')}</desc>
      {[0, 1, 2, 3, 4].map((tick) => {
        const value = geometry.min + (geometry.max - geometry.min) * tick / 4;
        const yy = geometry.y(value);
        return <g key={tick}><line x1={geometry.left} x2={geometry.right} y1={yy} y2={yy} stroke={token.colorBorderSecondary} strokeDasharray="3 4" /><text x={geometry.left - 10} y={yy + 4} textAnchor="end" fill={token.colorTextSecondary} fontSize="11">{metricText(value, '', 1)}</text></g>;
      })}
      {[0, 1, 2, 3, 4].map((tick) => {
        const time = geometry.first + (geometry.last - geometry.first) * tick / 4;
        return <text key={tick} x={geometry.left + (geometry.right - geometry.left) * tick / 4} y={240} textAnchor={tick === 0 ? 'start' : tick === 4 ? 'end' : 'middle'} fill={token.colorTextSecondary} fontSize="11">{new Date(time).toLocaleString(undefined, { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' })}</text>;
      })}
      <path d={geometry.path} fill="none" stroke={token.colorPrimary} strokeWidth="2" strokeLinejoin="round" />
      {selected && <><line x1={geometry.x(selected.time)} x2={geometry.x(selected.time)} y1={geometry.top} y2={geometry.bottom} stroke={token.colorTextQuaternary} strokeDasharray="4 3" /><circle cx={geometry.x(selected.time)} cy={geometry.y(selected.value)} r="4" fill={token.colorPrimary} stroke={token.colorBgContainer} strokeWidth="2" /></>}
    </svg> : <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description={t('detail_no_history')} />}
    <div className="infra-view-caption">{unit} · {points.length} {t('detail_recorded_samples')} · {t('detail_chart_gaps')}</div>
  </div>;
}
