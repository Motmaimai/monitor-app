const { execFile } = require('child_process');
const si = require('systeminformation');
const legacy = require('node-disk-info');
const log = require('../logger');

const number = value => value == null || String(value).trim() === '' ? null : Number.isFinite(Number(value)) ? Number(value) : null;
function volume(mount, size, free, filesystem, used) {
    const total = number(size), available = number(free);
    const usage = number(used) ?? (total != null && available != null ? total - available : null);
    if (!mount || !(total > 0) || available == null || available < 0 || available > total || usage == null || usage < 0 || usage > total) return null;
    return { _filesystem: filesystem, _blocks: total, _used: usage, _available: available,
        _capacity: `${Math.round(usage / total * 100)}%`, _mounted: String(mount) };
}
function cimDisks() {
    const command = "$ErrorActionPreference='Stop'; [Console]::OutputEncoding=[System.Text.UTF8Encoding]::new(); @(Get-CimInstance -ClassName Win32_LogicalDisk -Filter 'DriveType=3' | Select-Object DeviceID,Size,FreeSpace,FileSystem) | ConvertTo-Json -Compress";
    return new Promise((resolve, reject) => execFile('powershell.exe', ['-NoProfile', '-NonInteractive', '-Command', command],
        { windowsHide: true, timeout: 15000, maxBuffer: 1024 * 1024, encoding: 'utf8' }, (error, stdout) => {
            if (error) return reject(error);
            try {
                const parsed = JSON.parse(String(stdout).replace(/^\uFEFF/, '').trim());
                resolve((Array.isArray(parsed) ? parsed : parsed ? [parsed] : []).map(row => volume(row.DeviceID, row.Size, row.FreeSpace, 'Local Fixed Disk')).filter(Boolean));
            } catch (parseError) { reject(parseError); }
        }));
}
function nativeWindowsDisks() {
    const command = "$ErrorActionPreference='Stop'; [Console]::OutputEncoding=[System.Text.UTF8Encoding]::new(); @([System.IO.DriveInfo]::GetDrives() | Where-Object { $_.DriveType -eq 'Fixed' -and $_.IsReady } | Select-Object Name,TotalSize,TotalFreeSpace,AvailableFreeSpace) | ConvertTo-Json -Compress";
    return new Promise((resolve, reject) => execFile('powershell.exe', ['-NoProfile', '-NonInteractive', '-Command', command],
        { windowsHide: true, timeout: 15000, maxBuffer: 1024 * 1024, encoding: 'utf8' }, (error, stdout) => {
            if (error) return reject(error);
            try {
                const parsed = JSON.parse(String(stdout).replace(/^\uFEFF/, '').trim());
                resolve((Array.isArray(parsed) ? parsed : parsed ? [parsed] : []).map(row => volume(String(row.Name || '').replace(/\\+$/, ''), row.TotalSize, row.AvailableFreeSpace, 'Local Fixed Disk',
                    number(row.TotalSize) != null && number(row.TotalFreeSpace) != null ? Number(row.TotalSize) - Number(row.TotalFreeSpace) : undefined)).filter(Boolean));
            } catch (parseError) { reject(parseError); }
        }));
}
exports.collect = async () => {
    const failures = [];
    const sources = [
        ...(process.platform === 'win32' ? [['windows-driveinfo', nativeWindowsDisks], ['windows-cim', cimDisks]] : []),
        ['systeminformation', async () => (await si.fsSize()).map(row => volume(row.mount || row.fs, row.size, row.available,
            process.platform === 'win32' ? 'Local Fixed Disk' : row.type || row.fs, row.used)).filter(Boolean)],
        ['node-disk-info', async () => (await legacy.getDiskInfo()).map(row => volume(row._mounted, row._blocks, row._available, row._filesystem, row._used)).filter(Boolean)],
    ];
    for (const [source, read] of sources) {
        try {
            const disk = await read();
            if (!disk.length) throw new Error('Không có ổ đĩa hợp lệ');
            if (failures.length) log.warn(`Thu thập disk dùng nguồn dự phòng ${source}: ${failures.join('; ')}`);
            return { disk, diagnostic: { status: 'ok', source, collectedAt: new Date().toISOString() } };
        } catch (error) { failures.push(`${source}: ${String(error.message || error).slice(0, 300)}`); }
    }
    const error = failures.join('; ');
    log.error('Không thu thập được ổ đĩa:', error);
    return { disk: null, diagnostic: { status: 'error', error, collectedAt: new Date().toISOString() } };
};
