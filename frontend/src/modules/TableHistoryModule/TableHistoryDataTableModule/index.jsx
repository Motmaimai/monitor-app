import { MonitorLayout } from '@/layout';
import MonitorPanel from '@/modules/MonitorPanelModule';
import TableHistorySearchForm from '../Forms/TableHistorySearchForm';

export default function TableHistoryDataTableModule({ config, headerAction }) {
  return (
    <MonitorLayout>
      <MonitorPanel
        config={config}
        SearchForm={TableHistorySearchForm}
        headerAction={headerAction}
      ></MonitorPanel>
    </MonitorLayout>
  );
}
