import { Alert, Button, Card, Space, Tag, Typography } from 'antd';
import { LineChartOutlined } from '@ant-design/icons';
import useLanguage from '@/locale/useLanguage';
import { useMonitorContext } from '@/context/monitor';
import { formatDatetime, formatSizeUnits } from '@/utils/helpers';
import { diskPercent, formatUptime, healthIssues, isLocalDisk, memPercent } from '@/utils/serverHealth';
import { EmptyState, StatCard, timeAgo } from '@/components/infra';
import ServerProcessModal from '@/components/MonitorModal/ServerProcessModal';

const { Text } = Typography;

/** Tổng quan sức khoẻ server từ snapshot tài nguyên mới nhất (agent gửi 1 giờ/lần). */
export default function ServerOverviewTab({ server, latest, loaded }) {
  const translate = useLanguage();
  const { monitorContextAction } = useMonitorContext();

  if (loaded && !latest) {
    return (
      <Card size="small" className="infra-section">
        <EmptyState description={translate('no_agent_data')} />
      </Card>
    );
  }
  if (!latest) return null;

  const issues = healthIssues(latest);
  const disks = (latest.disk || []).filter(isLocalDisk);
  const worst = disks.length ? disks.reduce((w, d) => (diskPercent(d) > diskPercent(w) ? d : w)) : null;
  const ageHours = (Date.now() - new Date(latest.created).getTime()) / 3600e3;

  return (
    <Card
      size="small"
      className="infra-section"
      title={translate('server_health')}
      extra={
        <Button size="small" icon={<LineChartOutlined />} onClick={() => monitorContextAction.modalServerProcess.open()}>
          {translate('detailed_charts')}
        </Button>
      }
    >
      {ageHours >= 2 && (
        <Alert
          type="warning"
          showIcon
          style={{ marginBottom: 12 }}
          message={`${translate('agent_data_stale')} ${formatDatetime(latest.created)}`}
        />
      )}
      <div className="infra-stat-grid" style={{ marginBottom: 12 }}>
        <StatCard
          label="CPU"
          value={`${Number(latest.cpu?.currentLoad || 0).toFixed(1)}%`}
          hint={
            latest.cpu?.peakLoad != null
              ? `${translate('cpu_peak')} ${latest.cpu.peakLoad.toFixed(0)}% · ${latest.cpu?.cores ?? '-'} cores`
              : `${latest.cpu?.cores ?? '-'} cores / ${latest.cpu?.sockets ?? '-'} sockets`
          }
        />
        <StatCard
          label="RAM"
          value={`${memPercent(latest).toFixed(1)}%`}
          hint={`${formatSizeUnits(latest.memory?.usage)} / ${formatSizeUnits(latest.memory?.total)}`}
        />
        <StatCard
          label={translate('fullest_disk')}
          value={worst ? `${worst._mounted} ${diskPercent(worst).toFixed(0)}%` : '-'}
          hint={worst ? `${translate('free')} ${formatSizeUnits(worst._available)}` : null}
        />
        {latest.uptime != null && <StatCard label="Uptime" value={formatUptime(latest.uptime)} hint={latest.hostname} />}
        <StatCard
          label={translate('last_report')}
          value={timeAgo(latest.created)}
          hint={formatDatetime(latest.created)}
        />
      </div>
      <Space size={[6, 6]} wrap>
        {issues.length === 0 ? (
          <Tag color="green">{translate('no_issue')}</Tag>
        ) : (
          issues.map((i) => (
            <Tag key={i.key} color={i.level === 'error' ? 'red' : 'orange'}>
              {i.label}
            </Tag>
          ))
        )}
        {(latest.services || []).map((s) => (
          <Tag key={`svc-${s.name}`} color={s.running ? 'green' : 'red'}>
            {s.name}
          </Tag>
        ))}
        {latest.agentVersion && <Text type="secondary">agent {latest.agentVersion}</Text>}
      </Space>
      <ServerProcessModal serverIp={server.ip4} />
    </Card>
  );
}
