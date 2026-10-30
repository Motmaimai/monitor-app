import { Tooltip, theme } from 'antd';
import useLanguage from '@/locale/useLanguage';
import { formatDatetime } from '@/utils/helpers';
import { STATUS } from './status';

// Hình dạng khác nhau cho từng trạng thái để không chỉ dựa vào màu sắc.
export function StatusShape({ status, size = 10 }) {
  const { token } = theme.useToken();
  const meta = STATUS[status] || STATUS.unknown;
  const color = token[meta.token];
  const s = size;
  switch (meta.shape) {
    case 'triangle':
      return (
        <svg width={s} height={s} viewBox="0 0 10 10" aria-hidden style={{ flex: 'none' }}>
          <path d="M5 0.5 L9.6 9.2 H0.4 Z" fill={color} />
        </svg>
      );
    case 'square':
      return (
        <svg width={s} height={s} viewBox="0 0 10 10" aria-hidden style={{ flex: 'none' }}>
          <rect x="1" y="1" width="8" height="8" rx="1.5" fill={color} />
        </svg>
      );
    case 'ring':
      return (
        <svg width={s} height={s} viewBox="0 0 10 10" aria-hidden style={{ flex: 'none' }}>
          <circle cx="5" cy="5" r="3.6" fill="none" stroke={color} strokeWidth="1.8" />
        </svg>
      );
    default:
      return (
        <svg width={s} height={s} viewBox="0 0 10 10" aria-hidden style={{ flex: 'none' }}>
          <circle cx="5" cy="5" r="4.2" fill={color} />
        </svg>
      );
  }
}

/**
 * Nhãn trạng thái chuẩn: hình + chữ, tooltip hiển thị thời gian phản hồi và lần kiểm tra.
 * @param status online | warning | offline | unknown
 * @param time  thời gian phản hồi ping (ms)
 */
export default function DeviceStatusBadge({ status = 'unknown', time, checkedAt, compact = false }) {
  const translate = useLanguage();
  const { token } = theme.useToken();
  const meta = STATUS[status] || STATUS.unknown;
  const tip = [
    time != null && time !== 'unknown' ? `${translate('response_time')}: ${time} ms` : null,
    checkedAt ? `${translate('checked_at')}: ${formatDatetime(checkedAt)}` : null,
  ]
    .filter(Boolean)
    .join(' · ');
  const body = (
    <span
      className="infra-status"
      style={{
        color: status === 'unknown' ? token.colorTextSecondary : token[meta.token],
        borderColor: token.colorBorderSecondary,
      }}
    >
      <StatusShape status={status} />
      {!compact && <span className="infra-status-text">{translate(meta.label)}</span>}
    </span>
  );
  return tip || compact ? <Tooltip title={tip || translate(meta.label)}>{body}</Tooltip> : body;
}
