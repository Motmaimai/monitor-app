import { MonitorLayout } from '@/layout';
import MonitorPanel from '@/modules/MonitorPanelModule';

export default function DeviceDataTableModule({ config, headerAction }) {
  return (
    <MonitorLayout>
      <MonitorPanel config={config} headerAction={headerAction}></MonitorPanel>
    </MonitorLayout>
  );
}
