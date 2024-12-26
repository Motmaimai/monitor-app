import { MonitorLayout } from '@/layout';
import MonitorPanel from '@/modules/MonitorPanelModule';
import SwitchSearchForm from '../Forms/SwitchSearchForm';

export default function SwitchDataTableModule({ config, extra }) {
  return (
    <MonitorLayout>
      <MonitorPanel config={config} SearchForm={SwitchSearchForm} extra={extra}></MonitorPanel>
    </MonitorLayout>
  );
}
