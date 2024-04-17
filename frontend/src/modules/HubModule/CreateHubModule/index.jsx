import { MonitorLayout } from '@/layout';
import CreateItem from '@/modules/MonitorPanelModule/CreateItem';
import HubForm from '@/modules/HubModule/Forms/HubForm';

export default function CreateHubModule({ config }) {
  return (
    <MonitorLayout>
      <CreateItem config={config} CreateForm={HubForm} />
    </MonitorLayout>
  );
}
