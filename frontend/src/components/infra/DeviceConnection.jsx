import { useMonitorContext } from '@/context/monitor';
import useInfraResource from './useInfraResource';
import ConnectionContext from './connectionContext';

export default function DeviceConnection({ ip4, entity, children }) {
  const { state } = useMonitorContext();
  const resource = useInfraResource(entity === 'server' ? `server/reachability/${encodeURIComponent(ip4)}?fresh=1` : `common/pingIp/${encodeURIComponent(ip4)}`, { auto: state.isAuto, interval: 30000 });
  return <ConnectionContext.Provider value={{ ip4, ...resource }}>{children}</ConnectionContext.Provider>;
}
