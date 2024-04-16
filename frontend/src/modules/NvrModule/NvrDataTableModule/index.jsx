import { MonitorLayout } from '@/layout';
import MonitorPanel from '@/modules/MonitorPanelModule';
import NvrSearchForm from '../Forms/NvrSearchForm';

export default function NvrDataTableModule({ config, extra }) {
  return (
    <MonitorLayout>
      <MonitorPanel config={config} extra={extra} SearchForm={NvrSearchForm}></MonitorPanel>
    </MonitorLayout>
  );
}
