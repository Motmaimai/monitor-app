// Read-only local fixtures. Never imported into the production server.
import http from 'node:http';
import { createServer } from 'vite';

const now = Date.now();
const telemetry = { type: 'Smart-UPS SRT 10000', battery: { capacity: 1000, temperature: 310, runtime: 378900, replace: 1 }, input: { voltage: 229, frequency: 50, reason: 1 }, output: { voltage: 225, frequency: 50, load: 36, current: 16 }, diagnostics: { test_result: 1, test_date: '2026-11-16' } };
const history = Array.from({ length: 720 }, (_, index) => ({ ...telemetry, _id: `history-${index}`, created: new Date(now - (719 - index) * 3600000), battery: { ...telemetry.battery, temperature: 295 + index % 12 }, output: { ...telemetry.output, load: 28 + index % 25 } }));
const interfaces = Array.from({ length: 48 }, (_, index) => ({ 1: index + 1, 2: Buffer.from(`GigabitEthernet1/0/${index + 1}`), 3: 6, 5: 1000000000, 6: Buffer.from([0, 41, 194, 126, 219, index]), 7: index % 13 === 0 ? 2 : 1, 8: index % 5 === 0 ? 2 : 1 }));
const cameras = Array.from({ length: 32 }, (_, index) => ({ info: { id: String(index + 1), name: `CAM · Floor ${Math.floor(index / 8) + 1} · ${String(index + 1).padStart(2, '0')}`, sourceInputPortDescriptor: { ipAddress: `192.0.2.${100 + index}`, proxyProtocol: 'HIKVISION' } }, status: index === 31 ? null : { online: index % 17 !== 0 } }));
const logs = Array.from({ length: 55 }, (_, index) => ({ _id: `channel-log-${index}`, created: new Date(now - index * 7200000), channelId: String(index % 32 + 1), channelName: cameras[index % 32].info.name, channelIp: cameras[index % 32].info.sourceInputPortDescriptor.ipAddress, status: index % 2 === 0 }));
const api = http.createServer((req, res) => {
  res.setHeader('Access-Control-Allow-Origin', 'http://127.0.0.1:4177'); res.setHeader('Access-Control-Allow-Credentials', 'true'); res.setHeader('Access-Control-Allow-Headers', 'token,content-type');
  if (req.method === 'OPTIONS') { res.writeHead(204); res.end(); return; }
  res.setHeader('Content-Type', 'application/json');
  if (req.method !== 'GET') { res.writeHead(405); res.end(JSON.stringify({ success: false })); return; }
  const url = new URL(req.url, 'http://127.0.0.1'); const p = url.pathname;
  let result; let pagination;
  const paged = (rows) => { const page = Number(url.searchParams.get('page') || 1), limit = Number(url.searchParams.get('items') || 20); pagination = { page, count: rows.length }; return rows.slice((page - 1) * limit, page * limit); };
  if (p.includes('/common/pingIp/')) result = { alive: true, host: '192.0.2.20', numeric_host: '192.0.2.20', time: 1.2, avg: 1.2, min: 1, max: 1.4, stddev: .2, packetLoss: 0, output: 'LOCAL TEST FIXTURE\n4 packets transmitted, 4 received, 0% packet loss\nrtt min/avg/max = 1.0/1.2/1.4 ms' };
  else if (p.includes('/ups/getInfo/')) result = telemetry;
  else if (p.endsWith('/ups-history/trend')) result = history.slice(-Number(url.searchParams.get('hours') || 24));
  else if (p.endsWith('/ups-history/list')) result = paged([...history].reverse());
  else if (p.endsWith('/ups-event-log/list')) result = paged([{ _id: 'event-1', date: '17/11/2026', time: '08:15:00', user: 'UPS', event: 'Self-test passed', created: new Date() }]);
  else if (p.includes('/switch/snmp/table-view/')) result = p.endsWith('1.3.6.1.2.1.4.22') ? [{ 1: 1, 2: Buffer.from([0, 41, 194, 126, 219, 1]), 3: '192.0.2.101' }] : interfaces;
  else if (p.includes('/switch/snmp/')) result = 'Enterprise managed switch · TEST FIXTURE';
  else if (p.includes('/nvr/channel/')) result = cameras;
  else if (p.includes('/nvr/deviceInfo/')) result = { deviceName: 'NVR production floor', model: 'DS-TEST-32', serialNumber: 'LOCAL-FIXTURE-ONLY', firmwareVersion: 'V5.0', storageNumber: 4, channelNumber: 32 };
  else if (p.includes('/nvr/logSearch/')) result = paged(logs.filter((log) => !url.searchParams.has('channelId') || log.channelId === url.searchParams.get('channelId')));
  else if (p.includes('/map/')) result = [];
  else { res.writeHead(404); res.end(JSON.stringify({ success: false, message: 'No fixture' })); return; }
  res.end(JSON.stringify({ success: true, result, pagination }));
});
api.listen(4178, '127.0.0.1');
const vite = await createServer({ mode: 'dev', server: { host: '127.0.0.1', port: 4177, strictPort: true }, define: { 'import.meta.env.VITE_BACKEND_SERVER': JSON.stringify('http://127.0.0.1:4178/') } });
await vite.listen();
console.log('Local fixtures only: http://127.0.0.1:4177/tests/infra-preview/index.html');
for (const signal of ['SIGINT', 'SIGTERM']) process.on(signal, async () => { await vite.close(); api.close(() => process.exit(0)); });
