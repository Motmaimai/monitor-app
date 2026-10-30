import { theme } from 'antd';
import { useNavigate } from 'react-router-dom';
import useLanguage from '@/locale/useLanguage';
import useCanAccess from '@/hooks/useCanAccess';
import { DEVICE_TYPES, DeviceTypeIcon, STATUS, StatusShape, TYPE_ORDER } from '@/components/infra';

/** Một thẻ cho mỗi loại thiết bị: icon, số đang phản hồi / tổng, số có sự cố. */
export default function TypeCards({ devices }) {
  const translate = useLanguage();
  const { token } = theme.useToken();
  const navigate = useNavigate();
  const can = useCanAccess();

  return (
    <div className="its-types">
      {TYPE_ORDER.map((type) => {
        const list = devices.filter((d) => d.type === type);
        const c = { online: 0, warning: 0, offline: 0, unknown: 0 };
        list.forEach((d) => c[d.status]++);
        const bad = c.offline > 0;
        const path = DEVICE_TYPES[type].path;
        return (
          <button
            type="button"
            key={type}
            className="its-type"
            disabled={!can(path)}
            onClick={() => navigate(path)}
            style={{
              background: token.colorBgContainer,
              borderColor: bad ? token.colorError : token.colorBorderSecondary,
            }}
          >
            <span
              className="its-type-icon"
              style={{ background: bad ? token.colorErrorBg : token.colorPrimaryBg, color: bad ? token.colorError : token.colorPrimary }}
            >
              <DeviceTypeIcon type={type} />
            </span>
            <span className="its-type-body">
              <span className="its-type-label" style={{ color: token.colorTextSecondary }}>
                {translate(DEVICE_TYPES[type].label)}
              </span>
              <span className="its-type-value infra-num">
                {c.online + c.warning}
                <small style={{ color: token.colorTextTertiary }}>/{list.length}</small>
              </span>
              <span className="its-type-issues">
                {['offline', 'warning', 'unknown'].filter((s) => c[s]).map((s) => (
                  <span key={s} style={{ color: token[STATUS[s].token] }}>
                    <StatusShape status={s} size={8} /> {c[s]} {translate(STATUS[s].label).toLowerCase()}
                  </span>
                ))}
                {!c.offline && !c.warning && !c.unknown && list.length > 0 && (
                  <span style={{ color: token.colorSuccess }}>{translate('no_issue')}</span>
                )}
              </span>
            </span>
          </button>
        );
      })}
    </div>
  );
}
