const crypto = require('crypto');

function validate(item, history = false) {
  if (!item || typeof item !== 'object' || Array.isArray(item)) throw new Error('Invalid snapshot');
  const nameField = history ? 'name' : 'tableName';
  const data = {};
  for (const field of history ? ['name', 'fileCheck', 'dateCheck'] : ['tableName']) {
    if (typeof item[field] !== 'string' || !item[field].trim() || item[field].length > 240) throw new Error(`Invalid ${field}`);
    data[field] = item[field].trim();
  }
  for (const field of ['numberRow', 'totalSpace', 'usedSpace']) {
    const raw = item[field];
    if ((typeof raw !== 'number' && typeof raw !== 'string') || String(raw).trim() === '') throw new Error(`Invalid ${field}`);
    const value = Number(raw);
    if (!Number.isFinite(value) || value < 0 || (field === 'numberRow' && !Number.isSafeInteger(value))) throw new Error(`Invalid ${field}`);
    data[field] = value;
  }
  if (!data[nameField]) throw new Error('Missing table name');
  return data;
}

function key(data) {
  return crypto.createHash('sha256').update(JSON.stringify([
    data.fileCheck, data.dateCheck, data.name, data.numberRow, data.totalSpace, data.usedSpace,
  ])).digest('hex');
}

module.exports = { validate, key };
