import { useState } from 'react';
import { Button, Typography } from 'antd';
import { DashboardOutlined, ReloadOutlined } from '@ant-design/icons';
import useLanguage from '@/locale/useLanguage';
import useInfraOverview from '@/hooks/useInfraOverview';
import { formatDatetime } from '@/utils/helpers';
import { ErrorState, LoadingState, PageHeader, StatCard, STATUS } from '@/components/infra';
import TypeDistribution from './components/TypeDistribution';
import DeviceStatusTable from './components/DeviceStatusTable';
import RecentEvents from './components/RecentEvents';
import FloorPlans from './components/FloorPlans';
import TopServers from './components/TopServers';
import './overview.css';

const { Text } = Typography;

export default function OverviewModule() {
  const translate = useLanguage();
  const { data, loading, error, reload } = useInfraOverview();
  const [statusFilter, setStatusFilter] = useState('problem');

  const summary = data?.summary;
  const pct = (n) => (summary?.total ? `${Math.round((n / summary.total) * 100)}%` : '-');

  return (
    <div className="infra-overview">
      <PageHeader
        icon={<DashboardOutlined />}
        title={translate('infrastructure_overview')}
        subtitle={
          data ? (
            <Text type="secondary" style={{ fontSize: 12 }}>
              {translate('status_source_note')} · {translate('updated_at')} {formatDatetime(data.generatedAt)}
            </Text>
          ) : null
        }
        extra={
          <Button icon={<ReloadOutlined />} onClick={reload} loading={loading && !!data}>
            {translate('refresh')}
          </Button>
        }
      />

      {loading && !data ? (
        <LoadingState rows={8} />
      ) : error && !data ? (
        <ErrorState message={error} onRetry={reload} />
      ) : (
        <div className="infra-stack">
          <div className="infra-stat-grid">
            <StatCard
              label={translate('total_devices')}
              value={summary.total}
              hint={translate('five_device_types')}
              active={statusFilter === 'all'}
              onClick={() => setStatusFilter('all')}
            />
            {['online', 'warning', 'offline', 'unknown'].map((s) => (
              <StatCard
                key={s}
                status={s}
                label={translate(STATUS[s].label)}
                value={summary[s]}
                hint={pct(summary[s])}
                active={statusFilter === s}
                onClick={() => setStatusFilter(s)}
              />
            ))}
          </div>

          <div className="infra-overview-main">
            <DeviceStatusTable
              devices={data.devices}
              statusFilter={statusFilter}
              onStatusFilter={setStatusFilter}
              loading={loading}
            />
            <TypeDistribution byType={data.byType} />
          </div>

          <div className="infra-overview-bottom">
            <TopServers />
            <RecentEvents events={data.events} />
            <FloorPlans maps={data.maps} />
          </div>
        </div>
      )}
    </div>
  );
}
