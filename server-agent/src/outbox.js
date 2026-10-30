const api = require('./api');
const store = require('./store');
const config = require('./config');
const log = require('./logger');

// Hàng đợi cục bộ: khi backend không phản hồi, snapshot được giữ lại và gửi bù ở lần sau.
// Bản ghi gửi bù mang theo "created" gốc để biểu đồ lịch sử không bị lệch giờ.
const FILE = 'outbox.json';

async function flush() {
    const items = store.read(FILE, []);
    if (!items.length) return 0;
    let sent = 0;
    for (const item of items) {
        try {
            await api.post(item.url, item.body);
            sent++;
        } catch (e) {
            break;
        }
    }
    if (sent) {
        store.write(FILE, items.slice(sent));
        log.info(`Outbox: đã gửi bù ${sent}/${items.length} bản ghi`);
    }
    return sent;
}

function enqueue(url, body) {
    const items = store.read(FILE, []);
    items.push({ url, body });
    const max = config.get().outboxMax;
    store.write(FILE, items.length > max ? items.slice(items.length - max) : items);
}

// Gửi dữ liệu; nếu lỗi kết nối/5xx thì đưa vào outbox (kèm thời điểm tạo).
// queue=false: chỉ gửi, không lưu lại (dùng cho dữ liệu dạng upsert như /server/system).
async function send(url, body, queue) {
    try {
        await api.post(url, body);
        await flush();
        return true;
    } catch (e) {
        const status = e.response ? e.response.status : null;
        if (queue === false) {
            log.warn(`Không gửi được ${url} (${status || e.code || e.message})`);
        } else if (!status || status >= 500) {
            enqueue(url, Object.assign({ created: new Date().toISOString() }, body));
            log.warn(`Không gửi được ${url} (${status || e.code || e.message}), đã lưu vào outbox`);
        } else {
            log.error(`Backend từ chối ${url}: ${status}`);
        }
        return false;
    }
}

module.exports = { send, flush, size: () => store.read(FILE, []).length };
