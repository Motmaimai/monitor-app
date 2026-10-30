import { useMemo } from 'react';
import { Card, Progress, Table, Typography, theme } from 'antd';
import useLanguage from '@/locale/useLanguage';
import { DeviceStatusBadge, DeviceTypeIcon, STATUS_ORDER, WARNING_MS, timeAgo } from '@/components/infra';

const { Text } = Typography;

/** Xếp hạng phản hồi: mất kết nối trước, sau đó thiết bị phản hồi chậm nhất. */
export default function PingRanking({ devices, onOpen }) {
  const translate = useLanguage();
  const { token } = theme.useToken();

  const rows = useMemo(
    () =>
      devices
        .filter((d) => d.status !== 'unknown')
        .sort((a, b) => STATUS_ORDER.indexOf(a.status) - STATUS_ORDER.indexOf(b.status) || (b.time || 0) - (a.time || 0))
        .slice(0, 12),
    [devices]
  );

  const columns = [
    {
      title: translate('device_name'),
      render: (_, d) => (
        <span style={{ display: 'inline-flex', gap: 8, alignItems: 'center', minWidth: 0 }}>
          <DeviceTypeIcon type={d.type} style={{ color: token.colorTextTertiary }} />
          <span style={{ minWidth: 0 }}>
            <Text strong className="infra-ellipsis" style={{ display: 'block', maxWidth: 170 }}>
              {d.title || d.ip4}
            </Text>
            <Text type="secondary" style={{ fontSize: 12 }}>
              {d.ip4}
            </Text>
          </span>
        </span>
      ),
    },
    {
      title: translate('response_time'),
      width: 150,
      render: (_, d) =>
        d.status === 'offline' ? (
          <span>
            <DeviceStatusBadge status="offline" />
            {d.lastAliveAt && (
              <Text type="secondary" style={{ fontSize: 12, marginLeft: 6 }}>
                {timeAgo(d.lastAliveAt)}
              </Text>
            )}
          </span>
        ) : (
          <div className="infra-meter">
            <Progress
              percent={Math.min(100, ((d.time || 0) / WARNING_MS) * 100)}
              showInfo={false}
              size="small"
              strokeColor={d.status === 'warning' ? token.colorWarning : token.colorSuccess}
            />
            <span style={{ width: 54 }}>{d.time} ms</span>
          </div>
        ),
    },
  ];

  return (
    <Card size="small" className="infra-section" title={translate('ping_ranking')}>
      <Table
        className="infra-table"
        size="small"
        rowKey={(d) => `${d.type}-${d._id}`}
        columns={columns}
        dataSource={rows}
        pagination={false}
        onRow={(d) => ({ onClick: () => onOpen(d), style: { cursor: 'pointer' } })}
      />
    </Card>
  );
}
