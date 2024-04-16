import { MonitorLayout } from '@/layout';
import CreateItem from '@/modules/MonitorPanelModule/CreateItem';
import NvrForm from '@/modules/NvrModule/Forms/NvrForm';

export default function CreateNvrModule({ config }) {
  return (
    <MonitorLayout>
      <CreateItem config={config} CreateForm={NvrForm} />
    </MonitorLayout>
  );
}
