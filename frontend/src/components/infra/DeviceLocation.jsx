import { Button, Card, Descriptions, Typography } from 'antd';
import { EnvironmentOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import useLanguage from '@/locale/useLanguage';
import useMapsWithIp from './useMapsWithIp';
import { EmptyState } from './StateViews';

const { Text } = Typography;

/** Vị trí thiết bị: bộ phận, số thứ tự sắp xếp và các bản vẽ có chứa thiết bị. */
export default function DeviceLocation({ device }) {
  const translate = useLanguage();
  const navigate = useNavigate();
  const maps = useMapsWithIp(device?.ip4);

  return (
    <div className="infra-stack">
      <Card size="small" title={translate('location')} className="infra-section">
        <Descriptions
          size="small"
          column={{ xs: 1, md: 2 }}
          items={[
            { key: 'part', label: translate('part'), children: device?.part?.name || '-' },
            { key: 'order', label: translate('display_order'), children: device?.location ?? '-' },
          ]}
        />
      </Card>
      <Card size="small" title={translate('floor_plans')} className="infra-section">
        {maps.length ? (
          <div className="infra-stack" style={{ gap: 6 }}>
            {maps.map((m) => (
              <div key={m.key} style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <EnvironmentOutlined />
                <Text strong style={{ flex: 1 }}>
                  {m.title || m.key}
                </Text>
                <Text type="secondary" className="infra-num">
                  x {m.point.x} · y {m.point.y}
                </Text>
                <Button size="small" onClick={() => navigate(`/infra-map?map=${encodeURIComponent(m.key)}&ip=${device.ip4}`)}>
                  {translate('view_on_map')}
                </Button>
              </div>
            ))}
          </div>
        ) : (
          <EmptyState description={translate('not_on_any_plan')} />
        )}
      </Card>
    </div>
  );
}
