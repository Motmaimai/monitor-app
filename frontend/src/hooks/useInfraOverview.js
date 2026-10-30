import { useCallback, useEffect, useRef, useState } from 'react';
import { request } from '@/request';
import { useMonitorContext } from '@/context/monitor';

const REFRESH_MS = 30 * 1000;

/**
 * Dữ liệu tổng quan hạ tầng (GET infra/overview): trạng thái mọi thiết bị từ ping đã lưu,
 * sự kiện gần đây, tóm tắt bản vẽ. Tự làm mới 30 giây/lần khi bật "Tự động".
 */
export default function useInfraOverview() {
  const { state } = useMonitorContext();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const alive = useRef(true);

  const load = useCallback(async (silent) => {
    if (!silent) setLoading(true);
    const response = await request.get({ entity: 'infra/overview' });
    if (!alive.current) return;
    if (response?.success) {
      setData(response.result);
      setError(null);
    } else {
      setError(response?.message || 'infra/overview');
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    alive.current = true;
    load(false);
    return () => {
      alive.current = false;
    };
  }, [load]);

  useEffect(() => {
    if (!state.isAuto) return undefined;
    const id = setInterval(() => load(true), REFRESH_MS);
    return () => clearInterval(id);
  }, [state.isAuto, load]);

  return { data, loading, error, reload: () => load(false) };
}
