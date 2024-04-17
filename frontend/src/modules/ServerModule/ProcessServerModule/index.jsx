import { MonitorLayout } from '@/layout';
import ProcessTable from './ProcessTable';
import HistoryItem from '@/modules/MonitorPanelModule/HistoryItem';

export default function MonitorServerModule({ config }) {
  return (
    <MonitorLayout>
      <HistoryItem config={config} HistoryView={ProcessTable} />
    </MonitorLayout>
  );
}
