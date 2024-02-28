import { MonitorLayout } from '@/layout';
import MonitorPanel from '@/modules/MonitorPanelModule';

export default function UpsDataTableModule({ config, extra }) {
  return (
    <MonitorLayout>
      <MonitorPanel config={config} extra={extra}></MonitorPanel>
    </MonitorLayout>
  );
}
