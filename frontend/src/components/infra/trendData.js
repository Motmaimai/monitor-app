import { numeric } from './detailData';

export function trendPoints(samples, field, divisor = 1) {
  return (Array.isArray(samples) ? samples : []).map((sample) => ({
    time: new Date(sample.created).getTime(),
    value: numeric(field.split('.').reduce((value, key) => value?.[key], sample), divisor),
  })).filter((point) => Number.isFinite(point.time) && point.value != null).sort((a, b) => a.time - b.time);
}
export function chartGeometry(points, width, fixedDomain, maxGapMs = 3 * 3600000) {
  if (!points.length) return null;
  const left = 58, right = width - 16, top = 15, bottom = 214;
  const values = points.map((point) => point.value);
  const low = Math.min(...values), high = Math.max(...values);
  const padding = Math.max((high - low) * .12, 1);
  const domain = fixedDomain || [low < 0 ? low - padding : Math.max(0, low - padding), high + padding];
  const min = domain[0], max = Math.max(domain[1], min + 1);
  const first = points[0].time, last = points.at(-1).time;
  const x = (time) => first === last ? (left + right) / 2 : left + (time - first) / (last - first) * (right - left);
  const y = (value) => bottom - (value - min) / (max - min) * (bottom - top);
  const intervals = points.slice(1).map((point, index) => point.time - points[index].time).filter((value) => value > 0).sort((a, b) => a - b);
  const gap = Math.max(3600000, Math.min(maxGapMs, (intervals[Math.floor(intervals.length / 2)] || 3600000) * 2.5));
  const path = points.map((point, index) => `${index === 0 || point.breakBefore || point.time - points[index - 1].time > gap ? 'M' : 'L'}${x(point.time).toFixed(2)},${y(point.value).toFixed(2)}`).join(' ');
  return { left, right, top, bottom, min, max, first, last, x, y, path };
}
