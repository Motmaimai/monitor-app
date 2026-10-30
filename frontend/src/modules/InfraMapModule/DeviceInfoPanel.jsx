import { useState } from 'react';
import { Button, Descriptions, Empty, Space, Typography, message, theme } from 'antd';
import { CloseOutlined, DeleteOutlined, RightOutlined, WifiOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import useLanguage from '@/locale/useLanguage';
import useCanAccess from '@/hooks/useCanAccess';
import { request } from '@/request';
import { formatDatetime } from '@/utils/helpers';
import { DEVICE_TYPES, DeviceStatusBadge, DeviceTypeIcon, detailPath, statusFromPing } from '@/components/infra';

const { Title, Text } = Typography;

/** Panel thông tin thiết bị đang chọn trên bản vẽ. */
export default function DeviceInfoPanel({ point, editMode, onClose, onRemove, onPinged }) {
  const translate = useLanguage();
  const { token } = theme.useToken();
  const navigate = useNavigate();
  const can = useCanAccess();
  const [pinging, setPinging] = useState(false);

  if (!point) {
    return (
      <div className="im-panel im-panel-right" style={{ borderColor: token.colorBorderSecondary, background: token.colorBgContainer }}>
        <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description={translate('select_device_on_plan')} />
      </div>
    );
  }

  const path = detailPath(point.type, point.ip4);
  const device = point.device;

  const pingNow = async () => {
    setPinging(true);
    const res = await request.get({ entity: `common/pingIp/${point.ip4}` });
    setPinging(false);
    if (res?.result) {
      const st = statusFromPing(res.result);
      if (res.result.alive) message.success(`${point.ip4}: ${res.result.time} ms`);
      else message.error(`${point.ip4}: ${translate('status_offline')}`);
      onPinged(point.id, { status: st, time: res.result.alive ? res.result.time : null, checkedAt: new Date().toISOString() });
    }
  };

  return (
    <div className="im-panel im-panel-right" style={{ borderColor: token.colorBorderSecondary, background: token.colorBgContainer }}>
      <div style={{ display: 'flex', alignItems: 'flex-start', gap: 8 }}>
        <DeviceTypeIcon type={point.type} style={{ fontSize: 20, marginTop: 4, color: token.colorPrimary }} />
        <div style={{ flex: 1, minWidth: 0 }}>
          <Title level={5} style={{ margin: 0 }} className="infra-ellipsis">
            {point.title || point.ip4}
          </Title>
          <Text type="secondary" style={{ fontSize: 12 }}>
            {translate(DEVICE_TYPES[point.type]?.label || point.type)}
          </Text>
        </div>
        <Button type="text" size="small" icon={<CloseOutlined />} onClick={onClose} aria-label="close" />
      </div>
      <div style={{ margin: '10px 0' }}>
        <DeviceStatusBadge status={point.status} time={point.time} checkedAt={point.checkedAt} />
      </div>
      <Descriptions
        size="small"
        column={1}
        items={[
          { key: 'ip', label: 'IP', children: <Text copyable>{point.ip4}</Text> },
          device?.title && device.title !== point.title && { key: 'name', label: translate('device_name'), children: device.title },
          device?.part?.name && { key: 'part', label: translate('part'), children: device.part.name },
          point.time != null && { key: 'rt', label: translate('response_time'), children: `${point.time} ms` },
          point.lastAliveAt && { key: 'seen', label: translate('last_seen'), children: formatDatetime(point.lastAliveAt) },
          point.checkedAt && { key: 'checked', label: translate('checked_at'), children: formatDatetime(point.checkedAt) },
          { key: 'pos', label: translate('position'), children: <span className="infra-num">x {point.x} · y {point.y}</span> },
        ].filter(Boolean)}
      />
      {!device && (
        <Text type="secondary" style={{ fontSize: 12, display: 'block', marginTop: 6 }}>
          {translate('point_not_in_device_list')}
        </Text>
      )}
      <Space direction="vertical" style={{ width: '100%', marginTop: 12 }}>
        {can(path) && (
          <Button block type="primary" icon={<RightOutlined />} onClick={() => navigate(path)}>
            {translate('view_details')}
          </Button>
        )}
        <Button block icon={<WifiOutlined />} loading={pinging} onClick={pingNow}>
          {translate('ping_now')}
        </Button>
        {editMode && (
          <Button block danger icon={<DeleteOutlined />} onClick={() => onRemove(point.id)}>
            {translate('remove_from_plan')}
          </Button>
        )}
      </Space>
    </div>
  );
}
