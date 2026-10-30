import { theme } from 'antd';
import { FireOutlined } from '@ant-design/icons';
import { TEMP_ERROR, TEMP_WARN } from './config';

export function tempLevel(v) {
  if (v == null) return 'unknown';
  if (v >= TEMP_ERROR) return 'error';
  if (v >= TEMP_WARN) return 'warning';
  return 'ok';
}

/** Nhãn nhiệt độ: dùng cả trên bản vẽ (overlay) và trong panel bên phải. */
export default function TemperatureBadge({ value, label, large = false }) {
  const { token } = theme.useToken();
  const level = tempLevel(value);
  const color = { error: token.colorError, warning: token.colorWarning, ok: token.colorSuccess, unknown: token.colorTextTertiary }[level];
  return (
    <span
      className={`itr-temp${large ? ' is-large' : ''}`}
      style={{ borderColor: color, background: token.colorBgElevated, color: token.colorText }}
    >
      <FireOutlined style={{ color }} />
      <b className="infra-num" style={{ color }}>
        {value == null ? '—' : `${value.toFixed(1)} °C`}
      </b>
      {label && <span className="itr-temp-label">{label}</span>}
    </span>
  );
}
