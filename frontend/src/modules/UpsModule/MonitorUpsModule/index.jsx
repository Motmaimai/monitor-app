import { MonitorLayout } from '@/layout';
import MonitorUpsItem from './MonitorUpsItem';
import MonitorItem from '@/modules/MonitorPanelModule/MonitorItem';

export default function MonitorUpsModule({ config }) {
  return (
    <MonitorLayout>
      <MonitorItem config={config} MonitorView={MonitorUpsItem} />
    </MonitorLayout>
  );
}
