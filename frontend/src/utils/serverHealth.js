import diskType from '@/utils/diskType';

// Ngưỡng đánh giá sức khoẻ server từ 1 snapshot server-process.
// Snapshot cũ (trước server-agent v2) không có peakLoad/perf/services/uptime: các kiểm tra đó tự bỏ qua.
export const HEALTH_THRESHOLDS = {
  staleHours: 2, // agent gửi 1 giờ/lần, quá 2 giờ không có dữ liệu là bất thường
  cpuWarn: 80,
  cpuError: 90,
  memWarn: 85,
  memError: 95,
  diskWarn: 85,
  diskError: 95,
  diskLatencyWarnMs: 20,
  diskLatencyErrorMs: 50,
  diskQueueWarn: 2,
  rebootSeconds: 3600,
};

const T = HEALTH_THRESHOLDS;

export const isLocalDisk = (d) => d?._filesystem === diskType.LOCAL_FIXED_DISK;

export const diskPercent = (d) => (d?._blocks > 0 ? (d._used / d._blocks) * 100 : 0);

export const memPercent = (p) =>
  p?.memory?.total > 0 ? (p.memory.usage / p.memory.total) * 100 : 0;

/** "3d 4h" | "5h 12m" | "8m" */
export const formatUptime = (seconds) => {
  if (seconds == null) return '-';
  const m = Math.floor(seconds / 60);
  const d = Math.floor(m / 1440);
  const h = Math.floor((m % 1440) / 60);
  if (d) return `${d}d ${h}h`;
  if (h) return `${h}h ${m % 60}m`;
  return `${m}m`;
};

/** bytes/s -> "1.2 MB/s" */
export const formatRate = (bytesPerSec) => {
  if (bytesPerSec == null) return '-';
  const units = ['B/s', 'KB/s', 'MB/s', 'GB/s'];
  let v = bytesPerSec;
  let i = 0;
  while (v >= 1024 && i < units.length - 1) {
    v /= 1024;
    i++;
  }
  return `${v.toFixed(i ? 1 : 0)} ${units[i]}`;
};

/**
 * Danh sách vấn đề của 1 snapshot, mức nặng nhất trước.
 * @returns {{level: 'error'|'warning', key: string, label: string}[]}
 */
export function healthIssues(p, now = Date.now()) {
  if (!p) return [];
  const issues = [];
  const add = (level, key, label) => issues.push({ level, key, label });

  const ageHours = (now - new Date(p.created).getTime()) / 3600e3;
  if (ageHours >= T.staleHours) add('error', 'stale', `Mất dữ liệu ${Math.floor(ageHours)}h`);

  const cpu = Number(p.cpu?.currentLoad) || 0;
  const cpuPeak = Number(p.cpu?.peakLoad) || 0;
  if (cpu >= T.cpuError) add('error', 'cpu', `CPU ${cpu.toFixed(0)}%`);
  else if (cpu >= T.cpuWarn) add('warning', 'cpu', `CPU ${cpu.toFixed(0)}%`);
  else if (cpuPeak >= T.cpuError) add('warning', 'cpuPeak', `CPU đỉnh ${cpuPeak.toFixed(0)}%`);

  const mem = memPercent(p);
  if (mem >= T.memError) add('error', 'mem', `RAM ${mem.toFixed(0)}%`);
  else if (mem >= T.memWarn) add('warning', 'mem', `RAM ${mem.toFixed(0)}%`);

  (Array.isArray(p.disk) ? p.disk : []).filter(isLocalDisk).forEach((d) => {
    const pct = diskPercent(d);
    if (pct >= T.diskError) add('error', `disk-${d._mounted}`, `${d._mounted} ${pct.toFixed(0)}%`);
    else if (pct >= T.diskWarn)
      add('warning', `disk-${d._mounted}`, `${d._mounted} ${pct.toFixed(0)}%`);
  });

  (p.services || []).forEach((s) => {
    if (!s.running)
      add('error', `svc-${s.name}`, `${s.name} ${s.missing ? 'không tồn tại' : 'dừng'}`);
  });

  const latency = Math.max(Number(p.perf?.diskReadMs) || 0, Number(p.perf?.diskWriteMs) || 0);
  if (latency >= T.diskLatencyErrorMs)
    add('error', 'latency', `Độ trễ đĩa ${latency.toFixed(0)}ms`);
  else if (latency >= T.diskLatencyWarnMs)
    add('warning', 'latency', `Độ trễ đĩa ${latency.toFixed(0)}ms`);
  if ((Number(p.perf?.diskQueue) || 0) >= T.diskQueueWarn)
    add('warning', 'queue', `Hàng đợi đĩa ${Number(p.perf.diskQueue).toFixed(1)}`);

  if (p.uptime != null && p.uptime < T.rebootSeconds) add('warning', 'reboot', 'Vừa khởi động lại');

  return issues.sort((a, b) => (a.level === b.level ? 0 : a.level === 'error' ? -1 : 1));
}

export function healthLevel(p, now) {
  const issues = healthIssues(p, now);
  if (issues.some((i) => i.level === 'error')) return 'error';
  if (issues.length) return 'warning';
  return 'ok';
}
