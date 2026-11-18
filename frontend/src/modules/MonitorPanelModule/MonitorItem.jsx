import { useParams } from 'react-router-dom';
import { theme } from 'antd';
import NotFound from '@/components/NotFound';
import { DeviceDetailHeader, ErrorState, LoadingState } from '@/components/infra';
import DeviceConnection from '@/components/infra/DeviceConnection';
import useInfraResource from '@/components/infra/useInfraResource';
import '@/components/infra/detail.css';

export default function MonitorItem({ config, MonitorView }) {
  const { ip4 } = useParams();
  const { entity } = config;
  const { token } = theme.useToken();
  const resource = useInfraResource(`${entity}/findIp/${encodeURIComponent(ip4)}`);
  if (resource.loading && !resource.data) return <LoadingState rows={8} />;
  if (resource.error) return <ErrorState onRetry={resource.refresh} />;
  if (!resource.data) return <NotFound entity={entity} />;
  if (resource.data.ip4 !== ip4) return <LoadingState rows={8} />;
  return <DeviceConnection key={`${entity}-${ip4}`} ip4={ip4} entity={entity}>
    <div className="infra-detail-workspace" style={{ '--detail-muted': token.colorTextSecondary, '--detail-line': token.colorBorderSecondary, '--detail-fill': token.colorFillQuaternary }}>
      <DeviceDetailHeader entity={entity} device={resource.data} />
      <MonitorView key={`${entity}-${ip4}`} config={config} selectedItem={resource.data} />
    </div>
  </DeviceConnection>;
}
