import { formatSizeUnits } from '@/utils/helpers';

function bytes(b) {
  const v = Math.abs(b);
  return v < 1024 ? `${Math.round(v)} B` : formatSizeUnits(v);
}

export const fmtBytes = (b) => (b == null ? '—' : bytes(b));

/** "+1.20 GB" / "−300 MB" / "0" */
export function fmtDelta(b) {
  if (b == null) return '—';
  if (Math.abs(b) < 1024) return '0';
  return `${b > 0 ? '+' : '−'}${bytes(b)}`;
}

export const fmtInt = (n) => (n == null ? '—' : Math.round(n).toLocaleString('vi-VN'));

export function fmtRowsDelta(n) {
  if (n == null) return '—';
  if (n === 0) return '0';
  return `${n > 0 ? '+' : '−'}${Math.abs(Math.round(n)).toLocaleString('vi-VN')}`;
}

export const fmtPct = (v, digits = 1) => (v == null || isNaN(v) ? '—' : `${(v * 100).toFixed(digits)}%`);

// Cảnh báo theo bảng (từ API database/tables) - thay cho Check Capacity cũ
export const FLAGS = {
  spike: { label: 'db_flag_spike', color: 'orange', level: 'warning' },
  rows_decreased: { label: 'db_flag_rows_decreased', color: 'red', level: 'error' },
  size_decreased: { label: 'db_flag_size_decreased', color: 'volcano', level: 'warning' },
  new: { label: 'db_flag_new', color: 'blue', level: 'info' },
  unused_space: { label: 'db_flag_unused_space', color: 'default', level: 'info' },
};

export const FLAG_ORDER = ['rows_decreased', 'spike', 'size_decreased', 'new', 'unused_space'];
