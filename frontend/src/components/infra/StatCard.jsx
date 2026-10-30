import { theme } from 'antd';
import { StatusShape } from './DeviceStatusBadge';

/**
 * Ô KPI gọn: nhãn, giá trị lớn, ghi chú. Bấm được nếu có onClick (vd: lọc theo trạng thái).
 */
export default function StatCard({ label, value, hint, status, icon, active, onClick }) {
  const { token } = theme.useToken();
  return (
    <div
      role={onClick ? 'button' : undefined}
      tabIndex={onClick ? 0 : undefined}
      onClick={onClick}
      onKeyDown={(e) => onClick && (e.key === 'Enter' || e.key === ' ') && onClick()}
      className={`infra-stat${onClick ? ' is-clickable' : ''}${active ? ' is-active' : ''}`}
      style={{
        background: token.colorBgContainer,
        borderColor: active ? token.colorPrimary : token.colorBorderSecondary,
      }}
    >
      <div className="infra-stat-label" style={{ color: token.colorTextSecondary }}>
        {status ? <StatusShape status={status} /> : icon}
        {label}
      </div>
      <div className="infra-stat-value">{value}</div>
      {hint != null && (
        <div className="infra-stat-hint" style={{ color: token.colorTextTertiary }}>
          {hint}
        </div>
      )}
    </div>
  );
}
