import { ErpLayout } from '@/layout';
import CreateItem from '@/modules/ErpPanelModule/CreateItem';
import DeviceForm from '@/modules/DeviceModule/Forms/DeviceForm';

export default function CreateDeviceModule({ config }) {
  return (
    <ErpLayout>
      <CreateItem config={config} CreateForm={DeviceForm} />
    </ErpLayout>
  );
}
