const JOB_LABELS = {
    process: 'Snapshot tài nguyên',
    serverInfo: 'Thông tin server',
    localLog: 'Log CPU/RAM cục bộ',
    localFileSize: 'Dung lượng ổ đĩa cục bộ',
};
const NUMBER_FIELDS = ['cpuSampleSeconds', 'topProcessCpuThreshold', 'topProcessMemThreshold'];
const BOOL_FIELDS = ['perfCounters', 'localLog', 'archiveProcessedCsv', 'autoStart'];

const form = document.getElementById('cfg');
const logsEl = document.getElementById('logs');
let current = null;

function fmt(t) {
    return t ? new Date(t).toLocaleString() : '-';
}

function el(tag, text) {
    const e = document.createElement(tag);
    if (text !== undefined) e.textContent = text;
    return e;
}

function renderStatus(st) {
    current = st;
    const tbody = document.querySelector('#jobs tbody');
    tbody.replaceChildren();
    Object.keys(JOB_LABELS).forEach((name) => {
        const j = st.jobs[name] || {};
        const tr = el('tr');
        tr.append(el('td', JOB_LABELS[name]), el('td', fmt(j.lastRun)), el('td', fmt(j.lastOk)),
            el('td', j.durationMs ? `${j.durationMs} ms` : '-'));
        const err = el('td', j.lastError || j.lastWarning || '');
        err.className = j.lastError ? 'error' : 'warning-text';
        tr.append(err);
        const td = el('td');
        const btn = el('button', j.running ? 'Đang chạy...' : 'Chạy ngay');
        btn.disabled = !!j.running;
        btn.onclick = () => window.agent.run(name);
        td.append(btn);
        tr.append(td);
        tbody.append(tr);
    });
    document.getElementById('outbox').textContent = st.outbox ? `Đang chờ gửi lại: ${st.outbox}` : 'Kết nối OK';
    document.getElementById('outbox').className = st.outbox ? 'badge warn' : 'badge ok';
    const t = st.tracking || {};
    const r = t.lastResult;
    document.getElementById('tracking').textContent = !t.dir
        ? 'Đọc tracking_tables: chưa cấu hình'
        : `Đọc tracking_tables tại ${t.dir}` + (r ? ` — gần nhất: ${r.file} (${r.rows} bảng${r.error ? ', lỗi: ' + r.error : ''}) lúc ${fmt(r.at)}` : '');

}

function fillForm(cfg) {
    Array.from(form.elements).forEach((input) => {
        if (!input.name || !(input.name in cfg)) return;
        if (input.type === 'checkbox') input.checked = !!cfg[input.name];
        else if (input.name === 'services') input.value = (cfg.services || []).join(',');
        else input.value = cfg[input.name];
    });
}

function readForm() {
    const cfg = {};
    Array.from(form.elements).forEach((input) => {
        if (!input.name) return;
        if (BOOL_FIELDS.includes(input.name)) cfg[input.name] = input.checked;
        else if (NUMBER_FIELDS.includes(input.name)) cfg[input.name] = Number(input.value);
        else cfg[input.name] = input.value.trim();
    });
    return cfg;
}

function appendLog(entry) {
    logsEl.textContent += `${new Date(entry.time).toLocaleTimeString()} [${entry.level}] ${entry.msg}\n`;
    const lines = logsEl.textContent.split('\n');
    if (lines.length > 300) logsEl.textContent = lines.slice(-300).join('\n');
    logsEl.scrollTop = logsEl.scrollHeight;
}

form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const out = document.getElementById('configResult');
    try {
        const st = await window.agent.saveConfig(readForm());
        fillForm(st.config);
        renderStatus(st);
        out.className = 'ok-text';
        out.textContent = 'Đã lưu cấu hình và khởi động lại lịch job.';
    } catch (error) { out.className = 'error'; out.textContent = `Không lưu được cấu hình: ${error.message}`; }
});

document.getElementById('pick').onclick = async () => {
    const dir = await window.agent.pickDir();
    if (dir) form.elements.trackingDir.value = dir;
};
document.getElementById('test').onclick = async () => {
    const out = document.getElementById('testResult');
    out.textContent = 'Đang kiểm tra...';
    const r = await window.agent.testConnection(form.elements.apiUrl.value.trim());
    out.textContent = r.ok ? `Kết nối được backend (HTTP ${r.status})` : `Không kết nối được: ${r.error || 'HTTP ' + r.status}`;
    out.className = r.ok ? 'ok-text' : 'error';
};

document.getElementById('openLogs').onclick = () => current && window.agent.openPath(current.logDir);
(async () => {
    const st = await window.agent.status();
    fillForm(st.config);
    renderStatus(st);
    (await window.agent.logs()).forEach(appendLog);
    window.agent.onStatus(renderStatus);
    window.agent.onLog(appendLog);
})();
