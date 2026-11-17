import { lazy, Suspense, useEffect, useState } from 'react';
import { Alert, Button, Modal, Skeleton, Space, Tabs, Typography } from 'antd';
import { DatabaseOutlined, ReloadOutlined } from '@ant-design/icons';
import { FullScreen, useFullScreenHandle } from 'react-full-screen';
import { DashboardLayout } from '@/layout';
import { useMonitorContext } from '@/context/monitor';
import { useDatabaseResource } from './useDatabaseResource';
import { DatabaseCatalog } from './components/DatabaseTables';
import { dateText, numberText, sizeText } from './formatters';
import { DatabaseDetail } from './components/DatabaseDetail';
import { SourceHistory } from './components/SourceHistory';
import './database.css';

const GrowthDashboard = lazy(() => import('./components/GrowthDashboard'));

export default function DatabaseModule() {
  const [tab, setTab] = useState('catalog');
  const [revision, setRevision] = useState(0);
  const [selected, setSelected] = useState(null);
  const overview = useDatabaseResource('database-info/overview', {}, revision);
  const stats = overview.data || {};
  const { state, monitorContextAction } = useMonitorContext();
  const fullScreen = useFullScreenHandle();
  useEffect(() => {
    if (state.isFullScreen && !fullScreen.active) fullScreen.enter().catch(() => monitorContextAction.isFullScreen.stop());
  }, [state.isFullScreen, fullScreen, monitorContextAction]);
  const refresh = () => setRevision((value) => value + 1);
  const metrics = [
    ['Bảng đang quản lý', numberText(stats.total)],
    ['Nhận dữ liệu trong 24h', numberText(stats.recent)],
    ['Tổng số dòng', numberText(stats.rows)],
    ['Dung lượng đã dùng', sizeText(stats.usedSpace)],
    ['Đồng bộ gần nhất', dateText(stats.lastSync)],
  ];
  return <DashboardLayout><FullScreen handle={fullScreen} onChange={(active) => { if (!active && state.isFullScreen) monitorContextAction.isFullScreen.stop(); }}>
    <div className="database-page">
      <div className="database-page-heading"><div><Typography.Title level={4}><DatabaseOutlined /> Quản lý dữ liệu Database</Typography.Title>
        <Typography.Text type="secondary">Snapshot bảng từ server-agent · Dung lượng, lịch sử và nguồn đồng bộ</Typography.Text></div>
        <Button icon={<ReloadOutlined />} onClick={refresh} loading={overview.loading}>Làm mới tổng quan</Button></div>
      {overview.error && <Alert showIcon type="error" message={overview.error} style={{ marginBottom: 12 }} />}
      <div className="database-metrics">{metrics.map(([label, value]) => <div className="database-metric" key={label}><Typography.Text type="secondary">{label}</Typography.Text><strong>{overview.loading || overview.error ? '—' : value}</strong></div>)}</div>
      <div className="database-workspace"><Tabs activeKey={tab} onChange={setTab} items={[
        { key: 'catalog', label: 'Danh sách bảng', children: <DatabaseCatalog revision={revision} onRefresh={refresh} onSelect={(row) => { setSelected(row); refresh(); }} /> },
        { key: 'sources', label: 'Lịch sử nguồn dữ liệu', children: tab === 'sources' ? <SourceHistory revision={revision} /> : null },
        { key: 'growth', label: 'Theo dõi tăng trưởng', children: tab === 'growth' ? <Suspense fallback={<Skeleton active />}><GrowthDashboard /></Suspense> : null },
      ]} /></div>
      {selected && <Modal open title={<Space><DatabaseOutlined />Chi tiết bảng</Space>} width={1200} style={{ top: 24, maxWidth: 'calc(100vw - 24px)' }} className="database-detail-modal" footer={<Button onClick={() => setSelected(null)}>Đóng</Button>} onCancel={() => setSelected(null)}>
        <DatabaseDetail key={selected.tableName} name={selected.tableName} onRefresh={refresh} />
      </Modal>}
    </div>
  </FullScreen></DashboardLayout>;
}
