import { useMemo } from 'react';
import { Typography, theme } from 'antd';
import { CheckCircleFilled } from '@ant-design/icons';
import useLanguage from '@/locale/useLanguage';
import DeviceTypeIcon from '../DeviceTypeIcon';
import { StatusShape } from '../DeviceStatusBadge';
import { DEVICE_TYPES, STATUS, STATUS_ORDER, TYPE_ORDER, timeAgo } from '../status';

const { Text } = Typography;

/**
 * Panel tóm tắt trạng thái các thiết bị trên một bản vẽ:
 * số lượng theo loại (icon) + danh sách thiết bị cần xử lý (offline trước, rồi phản hồi chậm).
 */
export default function PlanStatusPanel({ points, onOpen, children }) {
  const translate = useLanguage();
  const { token } = theme.useToken();

  const byType = useMemo(() => {
    const m = {};
    points.forEach((p) => {
      const t = TYPE_ORDER.includes(p.type) ? p.type : 'device';
      m[t] = m[t] || { total: 0, online: 0, warning: 0, offline: 0, unknown: 0 };
      m[t].total++;
      m[t][p.status]++;
    });
    return m;
  }, [points]);

  const problems = useMemo(
    () =>
      points
        .filter((p) => p.status === 'offline' || p.status === 'warning')
        .sort((a, b) => STATUS_ORDER.indexOf(a.status) - STATUS_ORDER.indexOf(b.status) || (b.time || 0) - (a.time || 0)),
    [points]
  );

  return (
    <aside className="plan-panel" style={{ borderColor: token.colorBorderSecondary, background: token.colorBgContainer }}>
      {children}

      <div className="plan-panel-section">
        <Text type="secondary" className="plan-panel-title">
          {translate('devices_on_plan')}
        </Text>
        {[...TYPE_ORDER, 'device'].filter((t) => byType[t]).map((t) => {
          const c = byType[t];
          return (
            <div key={t} className="plan-type-row">
              <DeviceTypeIcon type={t} style={{ color: token.colorTextSecondary, fontSize: 15 }} />
              <span className="plan-type-name">{translate(DEVICE_TYPES[t]?.label || t)}</span>
              <span className="plan-type-counts">
                {STATUS_ORDER.filter((s) => c[s] && s !== 'online').map((s) => (
                  <span key={s} title={translate(STATUS[s].label)} style={{ color: token[STATUS[s].token] }}>
                    <StatusShape status={s} size={8} /> {c[s]}
                  </span>
                ))}
                <b className="infra-num">
                  {c.online + c.warning}/{c.total}
                </b>
              </span>
            </div>
          );
        })}
      </div>

      <div className="plan-panel-section is-grow">
        <Text type="secondary" className="plan-panel-title">
          {translate('needs_attention')} {problems.length ? `(${problems.length})` : ''}
        </Text>
        {problems.length === 0 ? (
          <div className="plan-ok" style={{ color: token.colorSuccess, background: token.colorSuccessBg }}>
            <CheckCircleFilled /> {translate('all_plan_devices_ok')}
          </div>
        ) : (
          <div className="plan-problem-list">
            {problems.map((p) => (
              <button
                type="button"
                key={p.id}
                className="plan-problem"
                onClick={() => onOpen(p)}
                style={{ borderColor: token[STATUS[p.status].token], background: p.status === 'offline' ? token.colorErrorBg : token.colorWarningBg }}
              >
                <DeviceTypeIcon type={p.type} style={{ color: token[STATUS[p.status].token] }} />
                <span className="plan-problem-text">
                  <span className="infra-ellipsis">{p.title || p.ip4}</span>
                  <small>{p.ip4}</small>
                </span>
                <span className="plan-problem-metric" style={{ color: token[STATUS[p.status].token] }}>
                  {p.status === 'offline'
                    ? p.lastAliveAt
                      ? `${translate('down_for')} ${timeAgo(p.lastAliveAt)}`
                      : translate('status_offline')
                    : `${p.time} ms`}
                </span>
              </button>
            ))}
          </div>
        )}
      </div>
    </aside>
  );
}
