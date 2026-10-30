import { useEffect, useState } from 'react';
import { Button, Modal, Space, Tabs, Tag, Tooltip, Typography, message, theme } from 'antd';
import { EnvironmentOutlined, RightOutlined, WifiOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import useLanguage from '@/locale/useLanguage';
import useCanAccess from '@/hooks/useCanAccess';
import { request } from '@/request';
import { formatDatetime, formatSizeUnits } from '@/utils/helpers';
import { diskPercent, healthIssues, isLocalDisk, memPercent } from '@/utils/serverHealth';
import AlertHistory from '@/components/AlertHistory';
import NvrInfo from '@/components/NvrInfo';
import DeviceStatusBadge from './DeviceStatusBadge';
import DeviceTypeIcon from './DeviceTypeIcon';
import StatCard from './StatCard';
import { EmptyState, LoadingState } from './StateViews';
import { DEVICE_TYPES, detailPath, statusFromPing, timeAgo } from './status';

const { Title, Text } = Typography;

/** Tóm tắt tài nguyên server từ snapshot mới nhất của agent */
function ServerResources({ ip4 }) {
  const translate = useLanguage();
  const [latest, setLatest] = useState(undefined);
  useEffect(() => {
    request.get({ entity: `server-process/findIp/${ip4}` }).then((res) => setLatest(res?.success ? res.result : null));
  }, [ip4]);
  if (latest === undefined) return <LoadingState rows={3} />;
  if (!latest) return <EmptyState description={translate('no_agent_data')} />;
  const disks = (latest.disk || []).filter(isLocalDisk);
  const worst = disks.length ? disks.reduce((w, d) => (diskPercent(d) > diskPercent(w) ? d : w)) : null;
  const issues = healthIssues(latest);
  return (
    <div className="infra-stack">
      <div className="infra-stat-grid">
        <StatCard
          label="CPU"
          value={`${Number(latest.cpu?.currentLoad || 0).toFixed(0)}%`}
          hint={latest.cpu?.peakLoad != null ? `${translate('cpu_peak')} ${latest.cpu.peakLoad.toFixed(0)}%` : null}
        />
        <StatCard
          label="RAM"
          value={`${memPercent(latest).toFixed(0)}%`}
          hint={`${formatSizeUnits(latest.memory?.usage)} / ${formatSizeUnits(latest.memory?.total)}`}
        />
        <StatCard
          label={translate('fullest_disk')}
          value={worst ? `${worst._mounted} ${diskPercent(worst).toFixed(0)}%` : '-'}
          hint={worst ? `${translate('free')} ${formatSizeUnits(worst._available)}` : null}
        />
        <StatCard label={translate('last_report')} value={timeAgo(latest.created)} hint={formatDatetime(latest.created)} />
      </div>
      <Space size={[6, 6]} wrap>
        {issues.length ? (
          issues.map((i) => (
            <Tag key={i.key} color={i.level === 'error' ? 'red' : 'orange'}>
              {i.label}
            </Tag>
          ))
        ) : (
          <Tag color="green">{translate('no_issue')}</Tag>
        )}
      </Space>
    </div>
  );
}

/**
 * Xem nhanh một thiết bị (mở từ bản vẽ / danh sách nhóm), thay cho PingModal cũ.
 * device: { type, title, ip4, status?, time?, checkedAt?, lastAliveAt?, x?, y?, device?: { part, ... } }
 */
export default function DeviceQuickModal({ open, device, mapKey, onClose, onPinged }) {
  const translate = useLanguage();
  const navigate = useNavigate();
  const can = useCanAccess();
  const { token } = theme.useToken();
  const [ping, setPing] = useState(null);
  const [pinging, setPinging] = useState(false);

  useEffect(() => {
    setPing(null);
  }, [device?.ip4]);

  if (!device) return null;
  const type = device.type || 'device';
  const path = detailPath(type, device.ip4);
  const part = device.part?.name || device.device?.part?.name;
  const status = ping ? statusFromPing(ping) : device.status || 'unknown';
  const time = ping ? (ping.alive ? ping.time : null) : device.time;
  const maps = device.maps || device.device?.maps || [];
  const mapTarget = mapKey || maps[0];

  const pingNow = async () => {
    setPinging(true);
    const res = await request.get({ entity: `common/pingIp/${device.ip4}` });
    setPinging(false);
    if (res?.result) {
      const r = { ...res.result, checkedAt: new Date().toISOString() };
      setPing(r);
      if (r.alive) message.success(`${device.ip4}: ${r.time} ms`);
      else message.error(`${device.ip4}: ${translate('status_offline')}`);
      if (onPinged) onPinged({ status: statusFromPing(r), time: r.alive ? r.time : null, checkedAt: r.checkedAt });
    }
  };

  const go = (to) => {
    onClose();
    navigate(to);
  };

  const tabs = [
    { key: 'history', label: translate('ping_history'), children: <AlertHistory ip4={device.ip4} /> },
  ];
  if (type === 'server') tabs.unshift({ key: 'resources', label: translate('resources'), children: <ServerResources ip4={device.ip4} /> });
  if (type === 'nvr') tabs.unshift({ key: 'channels', label: translate('camera_channels'), children: <NvrInfo ip4={device.ip4} /> });

  return (
    <Modal
      open={open}
      onCancel={onClose}
      footer={null}
      width={980}
      destroyOnClose
      title={
        <div className="dqm-head">
          <span className="dqm-icon" style={{ background: token.colorPrimaryBg, color: token.colorPrimary }}>
            <DeviceTypeIcon type={type} />
          </span>
          <span style={{ minWidth: 0 }}>
            <Space size={10} wrap>
              <Title level={5} style={{ margin: 0 }}>
                {device.title || device.ip4}
              </Title>
              <DeviceStatusBadge status={status} time={time} checkedAt={ping?.checkedAt || device.checkedAt} />
            </Space>
            <br />
            <Text type="secondary" style={{ fontSize: 12, fontWeight: 400 }}>
              {translate(DEVICE_TYPES[type]?.label || type)}
              {part ? ` · ${part}` : ''}
            </Text>
          </span>
        </div>
      }
    >
      <div className="infra-stack">
        <div className="infra-stat-grid">
          <StatCard label="IP" value={<Text copyable={{ text: device.ip4 }} style={{ fontSize: 18 }}>{device.ip4}</Text>} />
          <StatCard
            label={translate('response_time')}
            value={time != null ? `${time} ms` : '—'}
            hint={ping ? translate('just_now') : device.checkedAt ? `${translate('checked_at')} ${timeAgo(device.checkedAt)}` : null}
          />
          <StatCard
            label={translate('last_seen')}
            value={ping?.alive ? translate('just_now') : device.lastAliveAt ? timeAgo(device.lastAliveAt) : '—'}
            hint={device.lastAliveAt ? formatDatetime(device.lastAliveAt) : null}
          />
          {device.x != null && <StatCard label={translate('position')} value={`${device.x}, ${device.y}`} hint={mapKey} />}
        </div>

        <Space wrap>
          {can(path) && (
            <Button type="primary" icon={<RightOutlined />} onClick={() => go(path)}>
              {translate('view_details')}
            </Button>
          )}
          <Button icon={<WifiOutlined />} loading={pinging} onClick={pingNow}>
            {translate('ping_now')}
          </Button>
          {mapTarget && (
            <Tooltip title={translate('nav_infra_map')}>
              <Button
                icon={<EnvironmentOutlined />}
                onClick={() => go(`/infra-map?map=${encodeURIComponent(mapTarget)}&ip=${device.ip4}`)}
              >
                {translate('view_on_map')}
              </Button>
            </Tooltip>
          )}
        </Space>

        <Tabs items={tabs} size="small" />
      </div>
    </Modal>
  );
}
