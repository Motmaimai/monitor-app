import { MonitorLayout } from '@/layout';
import MonitorPanel from '@/modules/MonitorPanelModule';
import TableHistorySearchForm from '../Forms/TableHistorySearchForm';

export default function ServerDataTableModule({ config }) {
  return (
    <MonitorLayout>
      <MonitorPanel config={config} SearchForm={TableHistorySearchForm}></MonitorPanel>
    </MonitorLayout>
  );
}
