export function number(value) {
  if (value == null || typeof value === 'string' && value.trim() === '' || typeof value === 'boolean') return null;
  const result = Number(value);
  return Number.isFinite(result) ? result : null;
}
export function percentage(value) { const n = number(value); return n != null && n >= 0 && n <= 100 ? n : null; }
export function ratio(used, total) { const u = number(used), t = number(total); return u != null && u >= 0 && t > 0 ? percentage(u / t * 100) : null; }
export function mountKey(value) { const key = typeof value === 'string' ? value.trim() : ''; return /^[a-z]:[\\/]?$/i.test(key) ? `${key[0].toUpperCase()}:` : key; }
export function volumes(snapshot) {
  return (Array.isArray(snapshot?.disk) ? snapshot.disk : []).filter(disk => disk && typeof disk === 'object').map(disk => {
    const total = number(disk._blocks), used = number(disk._used), available = number(disk._available);
    return { key: mountKey(disk._mounted), filesystem: disk._filesystem,
      total, used, free: available, percent: ratio(used, total) };
  }).filter(disk => disk.key && disk.total > 0);
}
export function summary(snapshot) {
  const disks = volumes(snapshot).filter(disk => disk.percent != null);
  return { cpu: percentage(snapshot?.cpu?.currentLoad), memory: ratio(snapshot?.memory?.usage, snapshot?.memory?.total),
    worst: disks.reduce((worst, disk) => !worst || disk.percent > worst.percent ? disk : worst, null) };
}
export function chartSeries(rows, metric, mount) {
  let missing = false;
  return (Array.isArray(rows) ? [...rows] : []).sort((a, b) => +new Date(a.time) - +new Date(b.time)).flatMap(row => {
    const time = +new Date(row.time);
    const disk = metric === 'disk' && Array.isArray(row.disks) ? row.disks.find(item => item && mountKey(item.mount) === mount) : null;
    const value = metric === 'disk' ? ratio(disk?.used, disk?.total) : metric === 'memory' ? percentage(row.memAvg) : percentage(row.cpuAvg);
    if (!Number.isFinite(time) || value == null) { missing = true; return []; }
    const point = { time, value, breakBefore: missing }; missing = false; return [point];
  });
}
export function mounts(rows, snapshot) {
  return [...new Set([...volumes(snapshot).map(disk => disk.key), ...(Array.isArray(rows) ? rows : []).flatMap(row => (Array.isArray(row.disks) ? row.disks : []).map(disk => mountKey(disk?.mount)).filter(Boolean))])].sort();
}
export function percentText(value) { return value == null ? '—' : `${value.toLocaleString(undefined, { maximumFractionDigits: 1 })}%`; }
