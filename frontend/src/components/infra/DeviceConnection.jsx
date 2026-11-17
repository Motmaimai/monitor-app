import { useMonitorContext } from '@/context/monitor';
import useInfraResource from './useInfraResource';
import ConnectionContext from './connectionContext';

export default function DeviceConnection({ ip4, children }) {
  const { state } = useMonitorContext();
  const resource = useInfraResource(`common/pingIp/${encodeURIComponent(ip4)}`, { auto: state.isAuto, interval: 30000 });
  return <ConnectionContext.Provider value={{ ip4, ...resource }}>{children}</ConnectionContext.Provider>;
}
