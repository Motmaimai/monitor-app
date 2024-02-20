import { MonitorLayout } from '@/layout';
import MonitorPanel from '@/modules/MonitorPanelModule';

export default function ServerDataTableModule({ config }) {
  return (
    <MonitorLayout>
      <MonitorPanel config={config}></MonitorPanel>
    </MonitorLayout>
  );
}
