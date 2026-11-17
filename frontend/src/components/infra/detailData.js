export function numeric(value, divisor = 1) {
  if (value == null || value === '' || typeof value === 'boolean') return null;
  const number = Number(value);
  return Number.isFinite(number) ? number / divisor : null;
}
export function metricText(value, unit = '', digits = 1) {
  const number = numeric(value);
  return number == null ? '—' : `${number.toLocaleString(undefined, { maximumFractionDigits: digits })}${unit ? ` ${unit}` : ''}`;
}
export function snmpText(value) {
  const bytes = value?.data || (Array.isArray(value) ? value : null);
  return bytes ? new TextDecoder().decode(new Uint8Array(bytes)).replace(/\0/g, '') : value == null ? '—' : String(value);
}
export function macText(value) {
  const bytes = value?.data || (Array.isArray(value) ? value : null);
  return bytes?.length ? bytes.map((byte) => Number(byte).toString(16).padStart(2, '0')).join(':').toUpperCase() : '—';
}
export function networkSpeed(value) {
  const number = numeric(value);
  if (!number) return '—';
  return metricText(number / (number >= 1e9 ? 1e9 : 1e6), number >= 1e9 ? 'Gbps' : 'Mbps', 2);
}
export function interfaceRows(data) {
  return (Array.isArray(data) ? data : []).map((row, index) => ({
    key: String(row[1] ?? index), index: row[1] ?? index, name: snmpText(row[2]), physical: Number(row[3]) === 6,
    speed: numeric(row[5]), mac: macText(row[6]), admin: numeric(row[7]), oper: numeric(row[8]),
  })).sort((a, b) => Number(a.index) - Number(b.index));
}
