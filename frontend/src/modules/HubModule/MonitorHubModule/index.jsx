import { MonitorLayout } from '@/layout';
import MonitorItem from '@/modules/MonitorPanelModule/MonitorItem';
import MonitorHubItem from './MonitorHubItem';

export default function MonitorHubModule({ config }) {
  return (
    <MonitorLayout>
      <MonitorItem config={config} MonitorView={MonitorHubItem} />
    </MonitorLayout>
  );
}
