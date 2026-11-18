import { useState } from 'react';
import { Button, Space, Tooltip, Typography, message, theme } from 'antd';
import { ArrowLeftOutlined, EditOutlined, EnvironmentOutlined, LoginOutlined, WifiOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { selectCurrentAdmin } from '@/redux/auth/selectors';
import useLanguage from '@/locale/useLanguage';
import { request } from '@/request';
import { monitor } from '@/redux/monitor/actions';
import { formatDatetime } from '@/utils/helpers';
import DeviceStatusBadge from './DeviceStatusBadge';
import DeviceTypeIcon from './DeviceTypeIcon';
import { DEVICE_TYPES, statusFromPing, timeAgo } from './status';
import useMapsWithIp from './useMapsWithIp';
import useDeviceConnection from './useDeviceConnection';

const { Title, Text } = Typography;

/** Header thống nhất cho trang chi tiết thiết bị. */
export default function DeviceDetailHeader({ entity, device }) {
  const translate = useLanguage();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { token } = theme.useToken();
  const maps = useMapsWithIp(device?.ip4);
  const [ping, setPing] = useState(null);
  const [pinging, setPinging] = useState(false);
  const connection = useDeviceConnection();
  const admin = useSelector(selectCurrentAdmin);
  const editable = ['admin', 'staffAdmin', 'staff'].includes(admin?.role);
  const lastSeen = entity === 'server' ? connection?.data?.checkedAt || device?.ping?.checkedAt : connection?.data?.lastAliveAt || (connection?.data?.alive ? connection.updatedAt : device?.ping?.lastAliveAt);

  const status = connection ? (connection.error ? 'unknown' : statusFromPing(connection.data)) : ping ? ping.status : statusFromPing(device?.ping);

  const pingNow = async () => {
    setPinging(true);
    const res = await request.get({ entity: `${entity}/ping/${device._id}` });
    setPinging(false);
    setPing({ status: res?.result ? 'online' : 'offline' });
    if (res?.result) message.success(`${device.ip4}: ${translate('status_online')}`);
    else message.error(`${device.ip4}: ${translate('status_offline')}`);
  };

  const edit = () => {
    dispatch(monitor.currentAction({ actionType: 'update', data: device }));
    navigate(`/${entity}/update/${device._id}`);
  };

  const meta = [
    device?.ip4 && <Text key="ip" copyable={{ text: device.ip4 }} className="infra-num">{device.ip4}</Text>,
    device?.part?.name && <span key="part">{device.part.name}</span>,
    lastSeen && (
      <Tooltip key="seen" title={formatDatetime(lastSeen)}>
        <span>
          {translate(entity === 'server' ? 'sr_ping_seen' : 'last_seen')}: {timeAgo(lastSeen)}
        </span>
      </Tooltip>
    ),
  ].filter(Boolean);

  return (
    <div className="infra-detail-header" style={{ borderColor: token.colorBorderSecondary, background: token.colorBgContainer }}>
      <Button type="text" icon={<ArrowLeftOutlined />} onClick={() => navigate(`/${entity}`)} aria-label="back" />
      <div className="infra-detail-icon" style={{ background: token.colorPrimaryBg, color: token.colorPrimary }}>
        <DeviceTypeIcon type={entity} />
      </div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <Space size={10} align="center" wrap>
          <Title level={4} style={{ margin: 0 }} className="infra-ellipsis">
            {device?.title || device?.ip4}
          </Title>
        <DeviceStatusBadge
            status={status}
            time={connection ? connection.data?.time : !ping && device?.ping?.alive ? device.ping.time : null}
            checkedAt={connection ? connection.data?.checkedAt || connection.updatedAt : device?.ping?.checkedAt}
          />
        </Space>
        <div className="infra-detail-meta" style={{ color: token.colorTextSecondary }}>
          <span>{translate(DEVICE_TYPES[entity]?.label || entity)}</span>
          {meta.map((m, i) => (
            <span key={i}>{m}</span>
          ))}
        </div>
      </div>
      <Space wrap size={6}>
        {entity === 'nvr' && (
          <Button
            icon={<LoginOutlined />}
            onClick={() => window.open(`http://${device.ip4}/doc/page/login.asp`, '_blank', 'noreferrer,width=1200,height=800')}
          >
            {translate('login')}
          </Button>
        )}
        {maps.length > 0 && (
          <Button
            icon={<EnvironmentOutlined />}
            onClick={() => navigate(`/infra-map?map=${encodeURIComponent(maps[0].key)}&ip=${device.ip4}`)}
          >
            {translate('view_on_map')}
          </Button>
        )}
        <Button icon={<WifiOutlined />} loading={connection ? connection.loading : pinging} onClick={connection ? connection.refresh : pingNow}>
          {translate('ping_now')}
        </Button>
        <Button icon={<EditOutlined />} onClick={edit} disabled={!editable}>
          {translate('edit')}
        </Button>
      </Space>
    </div>
  );
}
