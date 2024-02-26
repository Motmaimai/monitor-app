import { MonitorLayout } from '@/layout';
import MonitorPanel from '@/modules/MonitorPanelModule';

export default function UpsDataTableModule({ config, extra, headerAction = [] }) {
  return (
    <MonitorLayout>
      <MonitorPanel config={config} extra={extra} headerAction={headerAction}></MonitorPanel>
    </MonitorLayout>
  );
}
