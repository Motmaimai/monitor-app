import { MonitorLayout } from '@/layout';
import MonitorPanel from '@/modules/MonitorPanelModule';
import TableHistorySearchForm from '../Forms/TableHistorySearchForm';
import CapacityModal from '@/components/MonitorModal/CapacityModal';
import CapacityMultiModal from '@/components/MonitorModal/CapacityMultiModal';

export default function TableHistoryDataTableModule({ config, headerAction }) {
  return (
    <MonitorLayout>
      <MonitorPanel
        config={config}
        SearchForm={TableHistorySearchForm}
        headerAction={headerAction}
      ></MonitorPanel>
      <CapacityModal />
      <CapacityMultiModal />
    </MonitorLayout>
  );
}
