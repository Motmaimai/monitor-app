#!/usr/bin/env node
// Chạy agent không cần giao diện (PM2 / Task Scheduler / Linux systemd).
//   node src/cli.js            chạy nền theo lịch
//   node src/cli.js --once     thu thập + gửi 1 lần rồi thoát (kiểm tra cấu hình)
// Thư mục dữ liệu: biến AGENT_DATA_DIR hoặc ./data
const path = require('path');
const agent = require('./agent');

const dataDir = process.env.AGENT_DATA_DIR || path.join(__dirname, '..', 'data');
agent.init(dataDir);

if (process.argv.includes('--once')) {
    (async () => {
        // Lấy mẫu CPU trong 2 giây để có số liệu thực tế.
        const cpuSampler = require('./collectors/cpuSampler');
        cpuSampler.start(60);
        cpuSampler.read('process');
        await new Promise((r) => setTimeout(r, 2000));
        await agent.run.serverInfo();
        await agent.run.process();
        console.log(JSON.stringify(agent.status().jobs, null, 2));
        process.exit(0);
    })();
} else {
    agent.start();
    process.on('SIGINT', () => {
        agent.stop();
        process.exit(0);
    });
}
