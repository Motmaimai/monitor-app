import { Timeline, Typography, theme } from 'antd';
import { formatDatetime } from '@/utils/helpers';
import DeviceTypeIcon from './DeviceTypeIcon';
import { EmptyState } from './StateViews';

const { Text } = Typography;

/** Dòng thời gian sự kiện. events: [{ source, level, title, message, ip4, created }] */
export default function EventTimeline({ events, onSelect }) {
  const { token } = theme.useToken();
  if (!events || !events.length) return <EmptyState />;
  const color = (level) =>
    level === 'offline' ? token.colorError : level === 'online' ? token.colorSuccess : token.colorInfo;
  return (
    <Timeline
      className="infra-timeline"
      items={events.map((e, i) => ({
        key: i,
        color: color(e.level),
        children: (
          <div
            className={onSelect ? 'infra-timeline-item is-clickable' : 'infra-timeline-item'}
            onClick={() => onSelect && onSelect(e)}
          >
            <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
              <DeviceTypeIcon type={e.source} style={{ color: token.colorTextTertiary }} />
              <Text strong className="infra-ellipsis">
                {e.title}
              </Text>
            </div>
            <Text type="secondary" style={{ fontSize: 12 }}>
              {e.message}
              {e.ip4 ? ` · ${e.ip4}` : ''} · {formatDatetime(e.created)}
            </Text>
          </div>
        ),
      }))}
    />
  );
}
