import { MonitorLayout } from '@/layout';
import MonitorPanel from '@/modules/MonitorPanelModule';

export default function DeviceDataTableModule({ config }) {
  return (
    <MonitorLayout>
      <MonitorPanel config={config}></MonitorPanel>
    </MonitorLayout>
  );
}
