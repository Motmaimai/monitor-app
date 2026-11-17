import CrudModule from '@/modules/CrudModule/CrudModule';
export default function AdminCrudModule(props) {
  return <CrudModule {...props} withUpload password />;
}
