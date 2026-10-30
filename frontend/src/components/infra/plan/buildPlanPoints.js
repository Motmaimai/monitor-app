const newer = (a, b) => new Date(a || 0).getTime() >= new Date(b || 0).getTime();

/**
 * Ghép điểm trên bản vẽ (map.point) với trạng thái:
 *  - pingByIp: kết quả map/pingAll (ping của chính các điểm trên bản vẽ)
 *  - devicesByIp: thiết bị trong danh mục (infra/overview) - lấy loại, bộ phận, ping đã lưu
 * Chọn nguồn có thời điểm kiểm tra mới hơn. overrides: kết quả "Ping ngay" theo id điểm.
 */
export function buildPlanPoints(rawPoints, devicesByIp = {}, pingByIp = {}, overrides = {}) {
  return (rawPoints || []).map((p, i) => {
    const id = p._id || p.__tmp || `p-${i}`;
    const device = devicesByIp[p.ip4] || null;
    const fromMap = pingByIp[p.ip4];
    const fromDevice = device && {
      status: device.status,
      time: device.time,
      checkedAt: device.checkedAt,
      lastAliveAt: device.lastAliveAt,
    };
    let st =
      fromMap && fromDevice
        ? newer(fromMap.checkedAt, fromDevice.checkedAt)
          ? fromMap
          : fromDevice
        : fromMap || fromDevice;
    if (overrides[id]) st = { ...st, ...overrides[id] };
    return {
      id,
      title: p.title,
      ip4: p.ip4,
      x: Number(p.x) || 0,
      y: Number(p.y) || 0,
      type: p.type || device?.type || 'device',
      status: st?.status || 'unknown',
      time: st?.time ?? null,
      checkedAt: st?.checkedAt || null,
      lastAliveAt: st?.lastAliveAt || device?.lastAliveAt || null,
      device,
    };
  });
}

export function countByStatus(points) {
  const c = { total: 0, online: 0, warning: 0, offline: 0, unknown: 0 };
  points.forEach((p) => {
    c.total++;
    c[p.status]++;
  });
  return c;
}
