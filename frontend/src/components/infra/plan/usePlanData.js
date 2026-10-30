import { useCallback, useEffect, useMemo, useState } from 'react';
import { request } from '@/request';
import { useMonitorContext } from '@/context/monitor';
import useInfraOverview from '@/hooks/useInfraOverview';
import { statusFromPingResult } from '../status';
import { buildPlanPoints, countByStatus } from './buildPlanPoints';

const PING_REFRESH_MS = 30 * 1000;

/**
 * Dữ liệu một bản vẽ theo key (map/findKey) + trạng thái các điểm (map/pingAll, 30 giây/lần khi bật Auto)
 * + thông tin thiết bị trong danh mục (infra/overview).
 */
export default function usePlanData(mapKey) {
  const { state } = useMonitorContext();
  const { data: overview } = useInfraOverview();
  const [map, setMap] = useState(null);
  const [error, setError] = useState(null);
  const [pingByIp, setPingByIp] = useState({});
  const [overrides, setOverrides] = useState({});
  const [pingAt, setPingAt] = useState(null);

  const loadMap = useCallback(async () => {
    setError(null);
    const res = await request.get({ entity: `map/findKey/${mapKey}` });
    if (res?.success && res.result) setMap(res.result);
    else setError(res?.message || `map/findKey/${mapKey}`);
  }, [mapKey]);

  const loadPing = useCallback(async () => {
    const res = await request.get({ entity: `map/pingAll/${mapKey}` });
    if (res?.success && Array.isArray(res.result)) {
      const byIp = {};
      res.result.forEach((r) => {
        byIp[r.ip4] = {
          status: statusFromPingResult(r),
          time: r.status ? r.time : null,
          checkedAt: r.checkedAt,
          lastAliveAt: r.lastAliveAt,
        };
      });
      setPingByIp(byIp);
      setPingAt(new Date());
    }
  }, [mapKey]);

  useEffect(() => {
    loadMap();
    loadPing();
  }, [loadMap, loadPing]);

  useEffect(() => {
    if (!state.isAuto) return undefined;
    const id = setInterval(loadPing, PING_REFRESH_MS);
    return () => clearInterval(id);
  }, [state.isAuto, loadPing]);

  const devicesByIp = useMemo(() => {
    const m = {};
    (overview?.devices || []).forEach((d) => {
      if (!m[d.ip4]) m[d.ip4] = d;
    });
    return m;
  }, [overview]);

  const points = useMemo(
    () => buildPlanPoints(map?.point, devicesByIp, pingByIp, overrides),
    [map, devicesByIp, pingByIp, overrides]
  );
  const counts = useMemo(() => countByStatus(points), [points]);

  const setOverride = useCallback((id, st) => setOverrides((o) => ({ ...o, [id]: st })), []);

  return { map, points, counts, error, pingAt, overview, reload: loadPing, retry: loadMap, setOverride };
}
