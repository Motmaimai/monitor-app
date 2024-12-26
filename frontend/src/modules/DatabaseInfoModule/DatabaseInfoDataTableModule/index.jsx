import { MonitorLayout } from '@/layout';
import MonitorPanel from '@/modules/MonitorPanelModule';
import DatabaseInfoSearchForm from '../Forms/DatabaseInfoSearchForm';

export default function DatabaseInfoDataTableModule({ config, extra, headerAction }) {
  return (
    <MonitorLayout>
      <MonitorPanel
        config={config}
        extra={extra}
        SearchForm={DatabaseInfoSearchForm}
        headerAction={headerAction}
      ></MonitorPanel>
    </MonitorLayout>
  );
}
