const mongoose = require('mongoose');

// Tổng quan hạ tầng cho Dashboard / Infrastructure Map.
// Chỉ đọc kết quả ping ĐÃ LƯU của từng thiết bị (không ping thêm), nên gọi thường xuyên vẫn nhẹ.
// GET /api/infra/overview?events=20
const TYPES = [
  { type: 'server', model: 'Server' },
  { type: 'ups', model: 'Ups' },
  { type: 'switch', model: 'Switch' },
  { type: 'nvr', model: 'Nvr' },
  { type: 'hub', model: 'Hub' },
];

const WARNING_MS = 300; // cùng quy ước với chú thích trạng thái trên giao diện

const statusOf = (ping) => {
  if (!ping || typeof ping.alive !== 'boolean') return 'unknown';
  if (!ping.alive) return 'offline';
  return Number(ping.time) >= WARNING_MS ? 'warning' : 'online';
};

const emptyCounts = () => ({ total: 0, online: 0, warning: 0, offline: 0, unknown: 0 });

const overview = async (req, res) => {
  try {
    const eventLimit = Math.min(parseInt(req.query.events) || 20, 100);
    const Part = mongoose.model('Part');

    const [lists, parts, maps, nvrEvents, upsEvents] = await Promise.all([
      Promise.all(
        TYPES.map(({ model }) =>
          mongoose
            .model(model)
            .find({ removed: false })
            .select('_id title ip4 location part ping isReport')
            .sort({ location: 1 })
            .lean()
        )
      ),
      Part.find({ removed: false }).select('_id name').lean(),
      mongoose.model('Map').find({ removed: false }).select('_id key title point.ip4 point.type').lean(),
      mongoose
        .model('NvrChannelLog')
        .find({ removed: false })
        .select('nvrIp channelId channelName channelIp status created')
        .sort({ created: -1 })
        .limit(eventLimit)
        .lean(),
      mongoose
        .model('UpsEventLog')
        .find({ removed: false })
        .select('ups date time event created')
        .sort({ created: -1 })
        .limit(eventLimit)
        .lean(),
    ]);

    const partName = {};
    parts.forEach((p) => {
      partName[String(p._id)] = p.name;
    });

    // Thiết bị nằm trên những bản vẽ nào (để mở nhanh vị trí trên Infrastructure Map)
    const mapsByIp = {};
    maps.forEach((m) =>
      (m.point || []).forEach((p) => {
        mapsByIp[p.ip4] = mapsByIp[p.ip4] || [];
        if (!mapsByIp[p.ip4].includes(m.key)) mapsByIp[p.ip4].push(m.key);
      })
    );

    const summary = emptyCounts();
    const byType = {};
    const devices = [];
    const statusByIp = {};

    TYPES.forEach(({ type }, i) => {
      byType[type] = emptyCounts();
      lists[i].forEach((d) => {
        const status = statusOf(d.ping);
        const item = {
          _id: d._id,
          type,
          title: d.title,
          ip4: d.ip4,
          location: d.location,
          part: d.part ? { _id: d.part, name: partName[String(d.part)] || null } : null,
          status,
          time: d.ping && d.ping.alive ? d.ping.time : null,
          checkedAt: (d.ping && d.ping.checkedAt) || null,
          lastAliveAt: (d.ping && d.ping.lastAliveAt) || null,
          isReport: d.isReport,
          maps: mapsByIp[d.ip4] || [],
        };
        devices.push(item);
        statusByIp[d.ip4] = status;
        byType[type].total++;
        byType[type][status]++;
        summary.total++;
        summary[status]++;
      });
    });

    const upsTitle = {};
    lists[TYPES.findIndex((t) => t.type === 'ups')].forEach((u) => {
      upsTitle[String(u._id)] = { title: u.title, ip4: u.ip4 };
    });

    const events = [
      ...nvrEvents.map((e) => ({
        source: 'nvr',
        level: e.status ? 'online' : 'offline',
        title: `${e.channelName || e.channelId} (${e.channelIp || '-'})`,
        message: e.status ? 'Camera channel online' : 'Camera channel offline',
        ip4: e.nvrIp,
        created: e.created,
      })),
      ...upsEvents.map((e) => {
        const ups = upsTitle[String(e.ups)] || {};
        return {
          source: 'ups',
          level: 'info',
          title: ups.title || 'UPS',
          message: e.event,
          ip4: ups.ip4 || null,
          created: e.created,
        };
      }),
    ]
      .sort((a, b) => new Date(b.created) - new Date(a.created))
      .slice(0, eventLimit);

    const mapSummary = maps.map((m) => {
      const counts = emptyCounts();
      (m.point || []).forEach((p) => {
        const status = statusByIp[p.ip4] || 'unknown';
        counts.total++;
        counts[status]++;
      });
      return { _id: m._id, key: m.key, title: m.title, counts };
    });

    return res.status(200).json({
      success: true,
      result: { summary, byType, devices, events, maps: mapSummary, generatedAt: new Date() },
      message: 'Infrastructure overview',
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      result: null,
      message: error.message,
    });
  }
};

module.exports = overview;
