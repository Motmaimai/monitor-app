import { MonitorLayout } from '@/layout';
import CreateItem from '@/modules/MonitorPanelModule/CreateItem';
import UpsForm from '@/modules/UpsModule/Forms/UpsForm';

export default function CreateUpsModule({ config }) {
  return (
    <MonitorLayout>
      <CreateItem config={config} CreateForm={UpsForm} />
    </MonitorLayout>
  );
}
