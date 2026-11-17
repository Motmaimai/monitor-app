import { useEffect, useState } from 'react';
import { Alert, Badge, Button, Empty, Popover, Space, Spin, Tag, Typography } from 'antd';
import { BellOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import useLanguage from '@/locale/useLanguage';
import useInfraResource from '@/components/infra/useInfraResource';
import { severityColor } from '@/modules/AlertCenter/api';
import '@/modules/AlertCenter/alert-center.css';

export default function Notification() {
  const t = useLanguage();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [count, setCount] = useState(0);
  const resource = useInfraResource('monitoring/notifications', { auto: true });
  const { refresh } = resource;
  useEffect(() => { if (resource.data) setCount(resource.data.unread); }, [resource.data]);
  useEffect(() => {
    const changed = () => refresh();
    window.addEventListener('monitoring:changed', changed);
    return () => window.removeEventListener('monitoring:changed', changed);
  }, [refresh]);
  const go = path => { setOpen(false); navigate(path); };
  const content = <div className="alert-bell-list">
    <Space style={{ width: '100%', justifyContent: 'space-between', marginBottom: 8 }}><Typography.Text strong>{t('ac_recent')}</Typography.Text><Typography.Text type="secondary">{count} {t('ac_unread')}</Typography.Text></Space>
    {resource.error && <Alert type="error" message={t('ac_load_failed')} action={<Button size="small" onClick={resource.refresh}>{t('refresh')}</Button>} />}
    {resource.loading && !resource.data && <Spin />}
    {resource.data?.items.map(item => <button key={item._id} className="alert-bell-item" data-unread={!item.read} onClick={() => go(`/alerts?incident=${item._id}`)}>
      <Space>{!item.read && <span className="alert-read-dot" aria-label={t('ac_unread')} />}<Tag color={severityColor[item.severity]}>{item.severity}</Tag><span>{item.status}</span></Space>
      <strong>{item.message}</strong><small>{item.deviceName || item.ip4} · {new Date(item.firstDetectedAt).toLocaleString()}</small>
    </button>)}
    {resource.data && !resource.data.items.length && <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description={t('ac_empty')} />}
    <Button type="link" block onClick={() => go('/alerts')}>{t('ac_open_center')}</Button>
  </div>;
  return <Popover placement="bottomRight" trigger="click" open={open} onOpenChange={value => { setOpen(value); if (value) resource.refresh(); }} content={content}>
    <Badge count={count} size="small" overflowCount={99} color="#1677ff"><Button type="text" size="small" icon={<BellOutlined />} aria-label={t('ac_title')} /></Badge>
  </Popover>;
}
