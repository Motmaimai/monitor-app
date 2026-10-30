import { Card, Tooltip, Typography, theme } from 'antd';
import { PictureOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import useLanguage from '@/locale/useLanguage';
import { EmptyState, STATUS, STATUS_ORDER, StatusShape } from '@/components/infra';

const { Text } = Typography;

/** Danh sách bản vẽ mặt bằng, số thiết bị theo trạng thái, mở Infrastructure Map. */
export default function FloorPlans({ maps }) {
  const translate = useLanguage();
  const { token } = theme.useToken();
  const navigate = useNavigate();

  return (
    <Card size="small" className="infra-section" title={translate('floor_plans')}>
      {!maps?.length ? (
        <EmptyState />
      ) : (
        <div className="infra-stack" style={{ gap: 6 }}>
          {maps.map((m) => (
            <div
              key={m._id}
              className="infra-plan-row"
              role="button"
              tabIndex={0}
              onClick={() => navigate(`/infra-map?map=${encodeURIComponent(m.key)}`)}
              onKeyDown={(e) => e.key === 'Enter' && navigate(`/infra-map?map=${encodeURIComponent(m.key)}`)}
              style={{ borderColor: token.colorBorderSecondary }}
            >
              <PictureOutlined style={{ color: token.colorTextTertiary }} />
              <div style={{ flex: 1, minWidth: 0 }}>
                <Text strong className="infra-ellipsis" style={{ display: 'block' }}>
                  {m.title || m.key}
                </Text>
                <Text type="secondary" style={{ fontSize: 12 }}>
                  {m.counts.total} {translate('devices_lower')}
                </Text>
              </div>
              <div style={{ display: 'flex', gap: 10 }}>
                {STATUS_ORDER.filter((s) => m.counts[s]).map((s) => (
                  <Tooltip key={s} title={translate(STATUS[s].label)}>
                    <span className="infra-num" style={{ display: 'inline-flex', alignItems: 'center', gap: 4, fontSize: 12 }}>
                      <StatusShape status={s} size={9} />
                      {m.counts[s]}
                    </span>
                  </Tooltip>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </Card>
  );
}
