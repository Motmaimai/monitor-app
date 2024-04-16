import { MonitorLayout } from '@/layout';
import MonitorSwitchItem from './MonitorSwitchItem';
import MonitorItem from '@/modules/MonitorPanelModule/MonitorItem';

export default function MonitorDeviceModule({ config }) {
  return (
    <MonitorLayout>
      <MonitorItem config={config} MonitorView={MonitorSwitchItem} />
    </MonitorLayout>
  );
}
