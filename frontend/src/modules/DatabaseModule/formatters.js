import { formatDatetime, formatSizeUnits } from '@/utils/helpers';

export const dateText = (value) => value && Number.isFinite(new Date(value).getTime()) ? formatDatetime(value) : '—';
export const sizeText = (value) => typeof value === 'number' ? formatSizeUnits(value * 1024) : '—';
export const numberText = (value) => typeof value === 'number' ? value.toLocaleString('vi-VN') : '—';
