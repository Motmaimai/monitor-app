import { Switch, Tooltip, Typography } from 'antd';
import { DeleteOutlined, EditOutlined, EyeOutlined, WifiOutlined } from '@ant-design/icons';
import { Link } from 'react-router-dom';
import { formatDatetime } from '@/utils/helpers';
import DeviceStatusBadge from './DeviceStatusBadge';
import DeviceTypeIcon from './DeviceTypeIcon';
import { detailPath, statusFromPing, timeAgo } from './status';

const { Text } = Typography;

/**
 * Cột chuẩn cho danh sách thiết bị. Trạng thái lấy từ `ping` đã lưu trong document
 * (không gọi API ping theo từng dòng như trước).
 */
export function deviceBaseColumns(translate, type) {
  return [
    {
      title: translate('status'),
      key: 'status',
      width: 120,
      render: (_, r) => (
        <DeviceStatusBadge
          status={statusFromPing(r.ping)}
          time={r.ping?.alive ? r.ping.time : null}
          checkedAt={r.ping?.checkedAt}
        />
      ),
    },
    {
      title: translate('device_name'),
      dataIndex: 'title',
      key: 'title',
      render: (title, r) => (
        <span style={{ display: 'inline-flex', gap: 8, alignItems: 'center' }}>
          <DeviceTypeIcon type={type} />
          <Link to={detailPath(type, r.ip4)}>
            <Text strong>{title || r.ip4}</Text>
          </Link>
        </span>
      ),
    },
    {
      title: translate('ip4'),
      dataIndex: 'ip4',
      key: 'ip4',
      render: (ip) => <Text copyable={{ text: ip }}>{ip}</Text>,
    },
    {
      title: translate('part'),
      dataIndex: ['part', 'name'],
      key: 'part',
      render: (v) => v || <Text type="secondary">-</Text>,
    },
  ];
}

export function lastSeenColumn(translate) {
  return {
    title: translate('last_seen'),
    key: 'last_seen',
    render: (_, r) =>
      r.ping?.lastAliveAt ? (
        <Tooltip title={formatDatetime(r.ping.lastAliveAt)}>{timeAgo(r.ping.lastAliveAt)}</Tooltip>
      ) : (
        <Text type="secondary">-</Text>
      ),
  };
}

/** Cột bật/tắt cờ boolean (isReport, isHost) cập nhật ngay qua API như trước */
export function toggleColumn(translate, field, label, onChange) {
  return {
    title: translate(label),
    dataIndex: field,
    key: field,
    align: 'center',
    render: (_, record) => (
      <Switch size="small" defaultChecked={record[field]} onChange={(checked) => onChange(record, checked)} />
    ),
  };
}

export function deviceRowActions(translate) {
  return [
    { label: translate('view_details'), key: 'monitor', icon: <EyeOutlined /> },
    { label: translate('ping_now'), key: 'ping', icon: <WifiOutlined /> },
    { label: translate('edit'), key: 'edit', icon: <EditOutlined /> },
    { type: 'divider' },
    { label: translate('delete'), key: 'delete', icon: <DeleteOutlined />, danger: true },
  ];
}
