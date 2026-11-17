import { Alert, Button, Space, Typography } from 'antd';
import { ReloadOutlined } from '@ant-design/icons';
import useLanguage from '@/locale/useLanguage';
import { formatDatetime } from '@/utils/helpers';
import './detail.css';

export function DetailToolbar({ title, resource, children }) {
  const t = useLanguage();
  return <div className="infra-view-toolbar"><div><Typography.Text strong>{title}</Typography.Text>
    <div className="infra-view-caption">{resource.updatedAt ? `${t('detail_updated')}: ${formatDatetime(resource.updatedAt)}` : t('detail_waiting')}</div>
  </div><Space wrap>{children}<Button icon={<ReloadOutlined />} loading={resource.loading} onClick={resource.refresh}>{t('refresh')}</Button></Space></div>;
}
export function ResourceError({ resource }) {
  const t = useLanguage();
  return resource.error ? <Alert className="infra-resource-error" type="warning" showIcon message={t(resource.data ? 'detail_stale_data' : 'detail_load_error')} action={<Button size="small" disabled={resource.loading} onClick={resource.refresh}>{t('retry')}</Button>} /> : null;
}
export function DetailMetrics({ items }) {
  return <div className="infra-detail-metrics">{items.map((item) => <div className={`infra-detail-metric ${item.tone || ''}`} key={item.label}>
    <span className="infra-view-caption">{item.label}</span><strong>{item.value ?? '—'}</strong>{item.hint && <span className="infra-view-caption">{item.hint}</span>}{item.children}
  </div>)}</div>;
}
