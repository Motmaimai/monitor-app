const mongoose = require('mongoose');

const Model = mongoose.model('ServerProcess');

const DAY_MS = 86400000;
const FORMATS = { hour: '%Y-%m-%d %H:00', day: '%Y-%m-%d' };

// Báo cáo xu hướng tài nguyên của 1 server, gom theo giờ hoặc theo ngày.
// GET server-process/report?ip4=10.0.0.1&from=<ms>&to=<ms>&bucket=hour|day
// Dữ liệu cũ (chưa có peakLoad/perf/network) vẫn dùng được: các chỉ số mới để null,
// cpuMax lấy theo currentLoad khi không có peakLoad.
const report = async (req, res) => {
  const { ip4 } = req.query;
  if (typeof ip4 !== 'string' || require('net').isIP(ip4) !== 4) {
    return res.status(400).json({ success: false, result: null, message: 'ip4 is required' });
  }

  const to = req.query.to ? new Date(parseInt(req.query.to)) : new Date();
  const hours = req.query.hours == null ? 24 : Number(req.query.hours);
  if (![24, 168, 720].includes(hours)) return res.status(400).json({ success: false, result: null, message: 'Invalid hours' });
  let from = req.query.from ? new Date(parseInt(req.query.from)) : new Date(to.getTime() - hours * 3600000);
  if (isNaN(from) || isNaN(to) || from >= to) {
    return res.status(400).json({ success: false, result: null, message: 'invalid from/to' });
  }
  // Giới hạn 1 năm; quá 31 ngày thì bắt buộc gom theo ngày để kết quả gọn.
  if (to - from > 366 * DAY_MS) from = new Date(to.getTime() - 366 * DAY_MS);
  let bucket = req.query.bucket === 'hour' ? 'hour' : 'day';
  if (bucket === 'hour' && to - from > 31 * DAY_MS) bucket = 'day';
  const timezone = /^[A-Za-z_+\-/:0-9]{1,40}$/.test(req.query.tz || '')
    ? req.query.tz
    : 'Asia/Ho_Chi_Minh';

  try {
    const rows = await Model.aggregate([
      { $match: { ip4, removed: false, created: { $gte: from, $lte: to } } },
      { $sort: { created: 1 } },
      {
        $group: {
          _id: { $dateToString: { format: FORMATS[bucket], date: '$created', timezone } },
          time: { $min: '$created' },
          count: { $sum: 1 },
          cpuAvg: { $avg: '$cpu.currentLoad' },
          cpuMax: { $max: { $ifNull: ['$cpu.peakLoad', '$cpu.currentLoad'] } },
          memAvg: {
            $avg: {
              $cond: [
                { $gt: ['$memory.total', 0] },
                { $multiply: [{ $divide: ['$memory.usage', '$memory.total'] }, 100] },
                null,
              ],
            },
          },
          memMax: {
            $max: {
              $cond: [
                { $gt: ['$memory.total', 0] },
                { $multiply: [{ $divide: ['$memory.usage', '$memory.total'] }, 100] },
                null,
              ],
            },
          },
          diskQueueMax: { $max: '$perf.diskQueue' },
          diskReadMsAvg: { $avg: '$perf.diskReadMs' },
          diskWriteMsAvg: { $avg: '$perf.diskWriteMs' },
          diskReadMsMax: { $max: '$perf.diskReadMs' },
          diskWriteMsMax: { $max: '$perf.diskWriteMs' },
          rxSecAvg: { $avg: '$network.rxSec' },
          txSecAvg: { $avg: '$network.txSec' },
          uptimeMin: { $min: '$uptime' },
          highLoadCount: { $sum: { $cond: [{ $ifNull: ['$topProcesses', false] }, 1, 0] } },
          disk: { $last: '$disk' },
        },
      },
      { $sort: { _id: 1 } },
    ]);

    const round = (v) => (typeof v === 'number' ? Math.round(v * 100) / 100 : null);
    const result = rows.map((r) => ({
      key: r._id,
      time: r.time,
      count: r.count,
      cpuAvg: round(r.cpuAvg),
      cpuMax: round(r.cpuMax),
      memAvg: round(r.memAvg),
      memMax: round(r.memMax),
      diskQueueMax: round(r.diskQueueMax),
      diskReadMsAvg: round(r.diskReadMsAvg),
      diskWriteMsAvg: round(r.diskWriteMsAvg),
      diskReadMsMax: round(r.diskReadMsMax),
      diskWriteMsMax: round(r.diskWriteMsMax),
      rxSecAvg: round(r.rxSecAvg),
      txSecAvg: round(r.txSecAvg),
      uptimeMin: r.uptimeMin == null ? null : r.uptimeMin,
      highLoadCount: r.highLoadCount,
      disks: (Array.isArray(r.disk) ? r.disk : []).filter(d => d && typeof d === 'object').map((d) => ({
        mount: d._mounted,
        filesystem: d._filesystem,
        used: d._used,
        total: d._blocks,
      })),
    }));

    return res.status(200).json({
      success: true,
      result,
      bucket,
      from,
      to,
      message: 'Successfully built server process report',
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      result: null,
      message: error.message,
    });
  }
};

module.exports = report;
