import { Card, Skeleton } from 'antd';
import useLanguage from '@/locale/useLanguage';
import { EmptyState } from '@/components/infra';
import ServerResourceSummary from '../ServerResourceSummary';
export default function ServerOverviewTab({ latest, loaded, onMonitor }) {
  const t = useLanguage();
  if (!loaded && !latest) return <Skeleton active paragraph={{ rows: 2 }} />;
  if (!latest) return <Card size="small"><EmptyState description={t('no_agent_data')} /></Card>;
  return <ServerResourceSummary latest={latest} onMonitor={onMonitor} />;
}
