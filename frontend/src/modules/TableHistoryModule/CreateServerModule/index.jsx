import { MonitorLayout } from '@/layout';
import CreateItem from '@/modules/MonitorPanelModule/CreateItem';
import ServerForm from '@/modules/ServerModule/Forms/ServerForm';

export default function CreateServerModule({ config }) {
  return (
    <MonitorLayout>
      <CreateItem config={config} CreateForm={ServerForm} />
    </MonitorLayout>
  );
}
