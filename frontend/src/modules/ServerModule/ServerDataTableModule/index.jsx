import { MonitorLayout } from '@/layout';
import MonitorPanel from '@/modules/MonitorPanelModule';
import ServerSearchForm from '../Forms/ServerSearchForm';

export default function ServerDataTableModule({ config }) {
  return (
    <MonitorLayout>
      <MonitorPanel config={config} SearchForm={ServerSearchForm}></MonitorPanel>
    </MonitorLayout>
  );
}
