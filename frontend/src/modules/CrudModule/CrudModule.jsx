import { useLayoutEffect } from 'react';
import { Button, Space, Typography } from 'antd';
import { EditOutlined, DeleteOutlined, LockOutlined } from '@ant-design/icons';
import { useDispatch, useSelector } from 'react-redux';
import { useCrudContext } from '@/context/crud';
import { selectCurrentItem } from '@/redux/crud/selectors';
import { crud } from '@/redux/crud/actions';
import { CrudLayout } from '@/layout';
import CreateForm from '@/components/CreateForm';
import UpdateForm from '@/components/UpdateForm';
import DeleteModal from '@/components/DeleteModal';
import ReadItem from '@/components/ReadItem';
import DataTable from '@/components/DataTable/DataTable';
import UpdatePassword from '@/modules/AdminCrudModule/UpdatePassword';
import useLanguage from '@/locale/useLanguage';
import { selectCurrentAdmin } from '@/redux/auth/selectors';
import { roleActions } from '@/components/administration/tableHelpers';

function RecordPanel({ config, formElements, withUpload, password }) {
  const t = useLanguage();
  const dispatch = useDispatch();
  const { state, crudContextAction: actions } = useCrudContext();
  const { result: record } = useSelector(selectCurrentItem);
  const admin = useSelector(selectCurrentAdmin);
  const allowed = roleActions(admin?.role);
  if (!record) return null;
  const selectAction = (action) => {
    dispatch(crud.currentAction({ actionType: action === 'delete' ? 'delete' : 'update', data: record }));
    if (action === 'delete') actions.modal.open();
    else if (action === 'password') actions.advancedBox.open();
    else actions.editBox.open();
  };
  return <>
    <div className="admin-record-actions"><Typography.Text strong>{config.entityDisplayLabels.map((key) => record[key]).filter(Boolean).join(' ')}</Typography.Text>
      <Space wrap>{allowed.edit && config.edit !== false && <Button size="small" icon={<EditOutlined />} onClick={() => selectAction('edit')}>{t('edit')}</Button>}
        {allowed.password && password && <Button size="small" icon={<LockOutlined />} onClick={() => selectAction('password')}>{t('Update Password')}</Button>}
        {allowed.delete && config.delete !== false && <Button size="small" danger icon={<DeleteOutlined />} disabled={record.isCoreSetting} onClick={() => selectAction('delete')}>{t('delete')}</Button>}
      </Space></div>
    {state.isReadBoxOpen && <ReadItem config={config} />}
    {state.isEditBoxOpen && <UpdateForm config={config} formElements={formElements} withUpload={withUpload} />}
    {password && state.isAdvancedBoxOpen && <UpdatePassword config={config} />}
  </>;
}
export default function CrudModule({ config, createForm, updateForm, withUpload = false, password = false }) {
  const dispatch = useDispatch();
  useLayoutEffect(() => { dispatch(crud.resetState()); }, [dispatch, config.entity]);
  return <CrudLayout config={config}
    sidePanelBottomContent={config.create !== false ? <CreateForm config={config} formElements={createForm} withUpload={withUpload} /> : null}
    sidePanelTopContent={<RecordPanel config={config} formElements={updateForm} withUpload={withUpload} password={password} />}>
    <DataTable key={config.entity} config={config} password={password} />
    {config.delete !== false && <DeleteModal config={config} />}
  </CrudLayout>;
}
