import { MonitorLayout } from '@/layout';
import MonitorPanel from '@/modules/MonitorPanelModule';
import UpsSearchForm from '../Forms/UpsSearchForm';

export default function UpsDataTableModule({ config, extra }) {
  return (
    <MonitorLayout>
      <MonitorPanel config={config} extra={extra} SearchForm={UpsSearchForm}></MonitorPanel>
    </MonitorLayout>
  );
}
