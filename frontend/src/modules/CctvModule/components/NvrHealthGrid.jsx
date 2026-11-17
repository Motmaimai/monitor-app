import { formatDuration } from '@/utils/helpers';
import { Card, Progress, Segmented, Tooltip } from 'antd';
import { useMemo, useState } from 'react';

/**
 * Gộp:
 *  - servers (nvr/listAll): tên, IP, ping
 *  - nvrs (tính từ nvr/allChannel): số kênh online/offline
 * => NVR nào ping chết hoặc không trả kênh cũng hiện ra, không bị "biến mất".
 */
function mergeNvrs(servers, nvrs) {
  // Redux khởi tạo result = null (default param chỉ áp dụng cho undefined) => phải tự chặn null
  const byIp = new Map((nvrs || []).map((n) => [n.ip, { ...n }]));
  (servers || []).forEach((s) => {
    if (!s?.ip4) return;
    const cur = byIp.get(s.ip4) || { ip: s.ip4, name: s.title, total: 0, online: 0, offline: 0 };
    cur.name = s.title || cur.name;
    cur.server = s;
    cur.alive = s.ping ? s.ping.alive !== false : true;
    cur.latency = s.ping?.time;
    byIp.set(s.ip4, cur);
  });
  return [...byIp.values()].map((n) => {
    let level = 'ok';
    if (n.alive === false) level = 'down';
    else if (n.offline > 0) level = n.offline / Math.max(n.total, 1) >= 0.1 ? 'bad' : 'warn';
    return { ...n, level };
  });
}

const RANK = { down: 0, bad: 1, warn: 2, ok: 3 };

export function NvrHealthGrid({ servers, nvrs, selectedIp, onSelect }) {
  const [filter, setFilter] = useState('all');

  const items = useMemo(() => {
    const merged = mergeNvrs(servers, nvrs).sort(
      (a, b) => RANK[a.level] - RANK[b.level] || b.offline - a.offline || String(a.name || '').localeCompare(String(b.name || '')),
    );
    return filter === 'issue' ? merged.filter((n) => n.level !== 'ok') : merged;
  }, [servers, nvrs, filter]);

  const issueCount = useMemo(
    () => mergeNvrs(servers, nvrs).filter((n) => n.level !== 'ok').length,
    [servers, nvrs],
  );

  return (
    <Card
      title="Tình trạng theo NVR"
      extra={
        <Segmented
          size="small"
          value={filter}
          onChange={setFilter}
          options={[
            { label: 'Tất cả', value: 'all' },
            { label: `Có vấn đề (${issueCount})`, value: 'issue' },
          ]}
        />
      }
    >
      {items.length === 0 ? (
        <div className="empty-ok">
          <div className="big">✓</div>
          Không có NVR nào gặp vấn đề
        </div>
      ) : (
        <div className="nvr-grid">
          {items.map((n) => {
            const pct = n.total ? (n.online / n.total) * 100 : 0;
            return (
              <div
                key={n.ip}
                className={`nvr-tile ${n.level} ${selectedIp === n.ip ? 'selected' : ''}`}
                onClick={() => onSelect?.(n.server || { ip4: n.ip, title: n.name })}
                role="button"
                aria-label={`Xem chi tiết ${n.name || n.ip}`}
                aria-haspopup="dialog"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onSelect?.(n.server || { ip4: n.ip, title: n.name });
                  }
                }}
              >
                <div className="nvr-tile-head">
                  <span className="nvr-tile-name" title={n.name}>{n.name}</span>
                  <span className="nvr-tile-ip">.{n.ip.split('.').pop()}</span>
                </div>

                {n.level === 'down' ? (
                  <div className="nvr-tile-count" style={{ color: 'var(--bad)', fontSize: 16 }}>
                    Mất kết nối NVR
                  </div>
                ) : (
                  <div className="nvr-tile-count">
                    {n.online}
                    <small> / {n.total} kênh</small>
                  </div>
                )}

                <Progress
                  percent={pct}
                  showInfo={false}
                  size="small"
                  strokeColor={n.level === 'ok' ? '#52c41a' : n.level === 'warn' ? '#fa8c16' : '#f5222d'}
                  style={{ margin: '2px 0' }}
                />

                <div className="nvr-tile-foot">
                  {n.offline > 0 ? (
                    <Tooltip title={n.oldestOfflineSince ? `Kênh lỗi lâu nhất: ${formatDuration(n.oldestOfflineSince)}` : ''}>
                      <span className="bad">{n.offline} offline</span>
                    </Tooltip>
                  ) : (
                    <span>{n.level === 'down' ? n.ip : 'Đầy đủ kênh'}</span>
                  )}
                  {n.latency != null && n.alive !== false && <span>{n.latency} ms</span>}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </Card>
  );
}
