import { useEffect, useState } from 'react';
import { request } from '@/request';

let cache = null;
let cacheAt = 0;
const TTL = 60 * 1000;

/** Các bản vẽ có chứa thiết bị (theo IP). Dùng chung cache 1 phút cho các trang chi tiết. */
export default function useMapsWithIp(ip4) {
  const [maps, setMaps] = useState([]);
  useEffect(() => {
    if (!ip4) return undefined;
    let alive = true;
    if (!cache || Date.now() - cacheAt > TTL) {
      cache = request.get({ entity: 'map/listAll' }).then((res) => (res?.success ? res.result || [] : []));
      cacheAt = Date.now();
    }
    cache.then((all) => {
      if (!alive) return;
      setMaps(
        all
          .map((m) => ({ key: m.key, title: m.title, point: (m.point || []).find((p) => p.ip4 === ip4) }))
          .filter((m) => m.point)
      );
    });
    return () => {
      alive = false;
    };
  }, [ip4]);
  return maps;
}
