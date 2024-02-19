import { MonitorLayout } from '@/layout';
import CreateItem from '@/modules/MonitorPanelModule/CreateItem';
import SwitchForm from '@/modules/SwitchModule/Forms/SwitchForm';

export default function CreateSwitchModule({ config }) {
  return (
    <MonitorLayout>
      <CreateItem config={config} CreateForm={SwitchForm} />
    </MonitorLayout>
  );
}
