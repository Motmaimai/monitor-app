import { MonitorLayout } from '@/layout';
import MonitorItem from '@/modules/MonitorPanelModule/MonitorItem';
import MonitorNvrItem from './MonitorNvrItem';

export default function MonitorNvrModule({ config }) {
  return (
    <MonitorLayout>
      <MonitorItem config={config} MonitorView={MonitorNvrItem} />
    </MonitorLayout>
  );
}
