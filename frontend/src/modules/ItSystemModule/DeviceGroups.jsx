import { useMemo, useState } from 'react';
import { Card, Collapse, Input, Typography, theme } from 'antd';
import { SearchOutlined } from '@ant-design/icons';
import useLanguage from '@/locale/useLanguage';
import { DEVICE_TYPES, DeviceTypeIcon, STATUS, STATUS_ORDER, StatusShape, TYPE_ORDER, timeAgo } from '@/components/infra';

const { Text } = Typography;

/** Nhóm thiết bị theo loại (thay cho cây thiết bị cũ): sự cố lên đầu, tìm kiếm, bấm để xem nhanh. */
export default function DeviceGroups({ devices, onOpen }) {
  const translate = useLanguage();
  const { token } = theme.useToken();
  const [q, setQ] = useState('');

  const groups = useMemo(() => {
    const query = q.trim().toLowerCase();
    return TYPE_ORDER.map((type) => {
      const all = devices.filter((d) => d.type === type);
      const list = all
        .filter((d) => !query || (d.title || '').toLowerCase().includes(query) || (d.ip4 || '').includes(query))
        .sort((a, b) => STATUS_ORDER.indexOf(a.status) - STATUS_ORDER.indexOf(b.status) || (a.location || 0) - (b.location || 0));
      const problems = all.filter((d) => d.status === 'offline' || d.status === 'warning').length;
      return { type, all, list, problems };
    }).filter((g) => g.all.length);
  }, [devices, q]);

  const items = groups.map((g) => ({
    key: g.type,
    label: (
      <span className="its-group-head">
        <DeviceTypeIcon type={g.type} style={{ color: token.colorTextSecondary }} />
        <span style={{ flex: 1 }}>{translate(DEVICE_TYPES[g.type].label)}</span>
        {g.problems > 0 && (
          <span className="its-group-badge" style={{ background: token.colorErrorBg, color: token.colorError }}>
            {g.problems}
          </span>
        )}
        <Text type="secondary" className="infra-num" style={{ fontSize: 12 }}>
          {g.list.length}
        </Text>
      </span>
    ),
    children: (
      <div className="its-group-list">
        {g.list.map((d) => (
          <button type="button" key={d._id} className="its-row" onClick={() => onOpen(d)}>
            <StatusShape status={d.status} />
            <span className="its-row-text">
              <span className="infra-ellipsis">{d.title || d.ip4}</span>
              <small>{d.ip4}</small>
            </span>
            <span className="its-row-metric" style={{ color: d.status === 'online' ? token.colorTextSecondary : token[STATUS[d.status].token] }}>
              {d.status === 'offline'
                ? d.lastAliveAt
                  ? `${translate('down_for')} ${timeAgo(d.lastAliveAt)}`
                  : translate('status_offline')
                : d.time != null
                ? `${d.time} ms`
                : '—'}
            </span>
          </button>
        ))}
        {!g.list.length && (
          <Text type="secondary" style={{ fontSize: 12, padding: '4px 8px', display: 'block' }}>
            {translate('no_data')}
          </Text>
        )}
      </div>
    ),
  }));

  return (
    <Card
      size="small"
      className="infra-section its-fill"
      title={translate('monitor_group')}
      extra={
        <Input
          size="small"
          allowClear
          prefix={<SearchOutlined />}
          placeholder={translate('search_device_placeholder')}
          value={q}
          onChange={(e) => setQ(e.target.value)}
          style={{ width: 180 }}
        />
      }
    >
      <Collapse
        size="small"
        ghost
        items={items}
        // Mặc định mở các nhóm đang có sự cố
        defaultActiveKey={groups.filter((g) => g.problems).map((g) => g.type)}
      />
    </Card>
  );
}
