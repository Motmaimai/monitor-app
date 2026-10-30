import { useCallback, useEffect, useState } from 'react';
import { request } from '@/request';

// Cache ngắn cho danh mục bảng: trang Tổng quan và Danh mục bảng dùng chung, dữ liệu chỉ đổi 1 lần/ngày.
const TTL = 2 * 60 * 1000;
let tablesCache = null;
let tablesAt = 0;

function useRequest(entity, deps, cached) {
  const [data, setData] = useState(cached ? cached() : null);
  const [loading, setLoading] = useState(!data);
  const [error, setError] = useState(null);
  const load = useCallback(async () => {
    setLoading(true);
    const res = await request.get({ entity });
    if (res?.success) {
      setData(res.result);
      setError(null);
    } else setError(res?.message || entity);
    setLoading(false);
    return res;
  }, deps); // eslint-disable-line react-hooks/exhaustive-deps
  return { data, setData, loading, error, load };
}

/** GET database/tables: trạng thái mới nhất + tăng trưởng + cảnh báo của từng bảng */
export function useDatabaseTables() {
  const fresh = () => (tablesCache && Date.now() - tablesAt < TTL ? tablesCache : null);
  const r = useRequest('database/tables', [], fresh);
  useEffect(() => {
    if (fresh()) return;
    r.load().then((res) => {
      if (res?.success) {
        tablesCache = res.result;
        tablesAt = Date.now();
      }
    });
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  return { ...r, reload: () => { tablesCache = null; return r.load(); } };
}

/** GET database/overview?days=: tổng dung lượng database theo ngày */
export function useDatabaseOverview(days) {
  const r = useRequest(`database/overview?days=${days}`, [days]);
  useEffect(() => {
    r.load();
  }, [days]); // eslint-disable-line react-hooks/exhaustive-deps
  return r;
}

/** GET database/tables/:name/history?days= */
export function useTableHistory(name, days) {
  const r = useRequest(`database/tables/${encodeURIComponent(name)}/history?days=${days}`, [name, days]);
  useEffect(() => {
    if (name) r.load();
  }, [name, days]); // eslint-disable-line react-hooks/exhaustive-deps
  return r;
}
