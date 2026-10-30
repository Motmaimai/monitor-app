import { Card, Tooltip, Typography, theme } from 'antd';
import { useNavigate } from 'react-router-dom';
import useLanguage from '@/locale/useLanguage';
import useCanAccess from '@/hooks/useCanAccess';
import { DEVICE_TYPES, DeviceTypeIcon, STATUS, STATUS_ORDER, TYPE_ORDER } from '@/components/infra';

const { Text } = Typography;

/** Phân bổ thiết bị theo loại, mỗi loại một thanh xếp chồng theo trạng thái. */
export default function TypeDistribution({ byType }) {
  const translate = useLanguage();
  const { token } = theme.useToken();
  const navigate = useNavigate();
  const can = useCanAccess();
  const max = Math.max(1, ...TYPE_ORDER.map((t) => byType?.[t]?.total || 0));

  return (
    <Card size="small" title={translate('device_distribution')} className="infra-section">
      <div className="infra-stack" style={{ gap: 10 }}>
        {TYPE_ORDER.map((type) => {
          const c = byType?.[type] || { total: 0 };
          const path = DEVICE_TYPES[type].path;
          const clickable = can(path);
          return (
            <div
              key={type}
              className={clickable ? 'infra-dist-row is-clickable' : 'infra-dist-row'}
              onClick={() => clickable && navigate(path)}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                <DeviceTypeIcon type={type} withLabel />
                <Text className="infra-num" strong>
                  {c.total}
                  {c.offline ? (
                    <Text type="danger" style={{ fontWeight: 400, marginLeft: 6, fontSize: 12 }}>
                      {c.offline} {translate('status_offline').toLowerCase()}
                    </Text>
                  ) : null}
                </Text>
              </div>
              <div
                className="infra-dist-bar"
                style={{ width: `${Math.max((c.total / max) * 100, c.total ? 4 : 0)}%`, background: token.colorFillSecondary }}
              >
                {STATUS_ORDER.slice()
                  .reverse()
                  .map((s) =>
                    c[s] ? (
                      <Tooltip key={s} title={`${translate(STATUS[s].label)}: ${c[s]}`}>
                        <span style={{ flex: c[s], background: token[STATUS[s].token] }} />
                      </Tooltip>
                    ) : null
                  )}
              </div>
            </div>
          );
        })}
      </div>
    </Card>
  );
}
