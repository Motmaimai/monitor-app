const mongoose = require('mongoose');
mongoose.Promise = global.Promise;

const serverProcessSchema = new mongoose.Schema({
  removed: {
    type: Boolean,
    default: false,
  },
  uuid: {
    type: String,
    trim: true,
  },
  ip4: {
    type: String,
    trim: true,
  },
  cpu: { type: Object, nullable: true },
  memory: { type: Object, nullable: true },
  disk: { type: Object, nullable: true },

  // ---- Bổ sung từ server-agent v2 (tuỳ chọn, bản ghi cũ không có các trường này) ----
  // cpu.peakLoad, cpu.logicalCores, memory.available/swapTotal/swapUsed nằm trong Object cũ.
  hostname: { type: String, trim: true },
  uptime: { type: Number }, // giây kể từ lần khởi động
  network: { type: Object }, // { iface, rxSec, txSec, rxBytes, txBytes, rxErrors, txErrors, rxDropped, txDropped }
  perf: { type: Object }, // Windows: { diskQueue, diskReadMs, diskWriteMs, diskBusy, cpuQueue, pagesSec, tcpEstablished }
  services: { type: Array }, // [{ name, running, startmode, cpu, mem }]
  topProcesses: { type: Object }, // chỉ có khi tải cao: { total, byCpu: [], byMem: [] }
  agentVersion: { type: String, trim: true },
  collectorStatus: { type: Object }, // diagnostics; optional for older agents

  updated: {
    type: Date,
    default: Date.now,
  },
  created: {
    type: Date,
    default: Date.now,
  },
});

// Tăng tốc findIp (lấy bản ghi mới nhất theo ip) và $lookup theo ip4 trong processAll.
serverProcessSchema.index({ ip4: 1, created: -1 }, { name: 'idx_server_process_ip4_created' });
serverProcessSchema.index({ created: -1 }, { name: 'idx_server_process_created' });

serverProcessSchema.plugin(require('mongoose-autopopulate'));
module.exports = mongoose.model('ServerProcess', serverProcessSchema);
