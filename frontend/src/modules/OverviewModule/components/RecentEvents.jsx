import { Card } from 'antd';
import { Link } from 'react-router-dom';
import useLanguage from '@/locale/useLanguage';
import { EventTimeline } from '@/components/infra';

/** Sự kiện gần đây: kênh camera đổi trạng thái (NvrChannelLog) và log UPS (UpsEventLog). */
export default function RecentEvents({ events }) {
  const translate = useLanguage();
  return (
    <Card
      size="small"
      className="infra-section"
      title={translate('recent_events')}
      extra={<Link to="/cctv">{translate('nav_cctv')}</Link>}
      styles={{ body: { maxHeight: 420, overflowY: 'auto', paddingTop: 16 } }}
    >
      <EventTimeline events={events} />
    </Card>
  );
}
