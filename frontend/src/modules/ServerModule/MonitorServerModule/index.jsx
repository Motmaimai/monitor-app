import { MonitorLayout } from '@/layout';
import MonitorServerItem from './MonitorServerItem';
import MonitorItem from '@/modules/MonitorPanelModule/MonitorItem';

export default function MonitorServerModule({ config }) {
  return (
    <MonitorLayout>
      <MonitorItem config={config} MonitorView={MonitorServerItem} />
    </MonitorLayout>
  );
}
