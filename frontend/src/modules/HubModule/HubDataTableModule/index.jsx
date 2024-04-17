import { MonitorLayout } from '@/layout';
import MonitorPanel from '@/modules/MonitorPanelModule';
import HubSearchForm from '../Forms/HubSearchForm';

export default function HubDataTableModule({ config, extra }) {
  return (
    <MonitorLayout>
      <MonitorPanel config={config} extra={extra} SearchForm={HubSearchForm}></MonitorPanel>
    </MonitorLayout>
  );
}
