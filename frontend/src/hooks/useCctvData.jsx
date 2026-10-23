import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { request } from '@/request';

const POLL_MS = 5000;          // trạng thái kênh: 5s
const LOG_POLL_MS = 30000;     // log 7 ngày: không cần 5s, 30s là đủ
const HISTORY_MAX = 720;       // 1 tiếng @ 5s

/**
 * Gom toàn bộ việc gọi API + tính toán số liệu tổng hợp vào 1 chỗ.
 * - Chặn request chồng nhau khi API chậm hơn 5s
 * - Lịch sử uptime lưu timestamp thật (không phải chuỗi giờ) để trục X đúng
 */
export function useCctvData(isAuto) {
  const [channels, setChannels] = useState([]);
  const [offlineState, setOfflineState] = useState([]);
  const [logs, setLogs] = useState([]);
  const [history, setHistory] = useState([]);
  const [lastUpdated, setLastUpdated] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const busy = useRef(false);

  const fetchStatus = useCallback(async () => {
    if (busy.current) return;
    busy.current = true;
    try {
      const [ch, st] = await Promise.all([
        request.get({ entity: 'nvr/allChannel' }),
        request.get({ entity: 'nvr/stateAllChannelOff' }),
      ]);
      if (ch?.success) {
        const list = ch.result || [];
        setChannels(list);
        const total = list.length;
        const online = list.filter((c) => c.status === true).length;
        setHistory((prev) => {
          const next = [
            ...prev,
            { time: new Date(), percentage: total ? (online / total) * 100 : 0, offline: total - online },
          ];
          return next.length > HISTORY_MAX ? next.slice(-HISTORY_MAX) : next;
        });
      }
      if (st?.success) setOfflineState(st.result || []);
      setError(!ch?.success);
      setLastUpdated(Date.now());
    } catch (e) {
      setError(true);
    } finally {
      busy.current = false;
      setLoading(false);
    }
  }, []);

  const fetchLogs = useCallback(async () => {
    try {
      const res = await request.get({ entity: 'nvr/logOffRecentWeek' });
      if (res?.success) setLogs(res.result || []);
    } catch (e) {
      /* giữ dữ liệu cũ */
    }
  }, []);

  useEffect(() => {
    fetchStatus();
    fetchLogs();
  }, [fetchStatus, fetchLogs]);

  useEffect(() => {
    if (!isAuto) return undefined;
    const a = setInterval(fetchStatus, POLL_MS);
    const b = setInterval(fetchLogs, LOG_POLL_MS);
    return () => {
      clearInterval(a);
      clearInterval(b);
    };
  }, [isAuto, fetchStatus, fetchLogs]);

  /* ---------- Số liệu tổng hợp ---------- */
  const summary = useMemo(() => {
    const total = channels.length;
    const online = channels.filter((c) => c.status === true).length;
    const offline = total - online;

    // Gom theo NVR
    const byNvr = {};
    channels.forEach((c) => {
      if (!byNvr[c.nvrIp]) {
        byNvr[c.nvrIp] = { ip: c.nvrIp, name: c.nvrName, total: 0, online: 0, offline: 0 };
      }
      const n = byNvr[c.nvrIp];
      n.total += 1;
      if (c.status === true) n.online += 1;
      else n.offline += 1;
    });

    // Kênh offline lâu nhất của mỗi NVR (từ stateAllChannelOff)
    offlineState.forEach((s) => {
      const n = byNvr[s.nvrIp];
      if (!n) return;
      const since = new Date(s.updated).getTime();
      if (!n.oldestOfflineSince || since < n.oldestOfflineSince) n.oldestOfflineSince = since;
    });

    const nvrNameByIp = Object.fromEntries(Object.values(byNvr).map((n) => [n.ip, n.name]));

    return {
      total,
      online,
      offline,
      uptime: total ? (online / total) * 100 : null,
      nvrs: Object.values(byNvr),
      nvrNameByIp,
    };
  }, [channels, offlineState]);

  return {
    channels,
    offlineState,
    logs,
    history,
    summary,
    lastUpdated,
    loading,
    error,
    refresh: () => {
      fetchStatus();
      fetchLogs();
    },
  };
}