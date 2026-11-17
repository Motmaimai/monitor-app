import { useState } from 'react';
import { Modal } from 'antd';
import { useDispatch, useSelector } from 'react-redux';
import { crud } from '@/redux/crud/actions';
import { useCrudContext } from '@/context/crud';
import { selectDeletedItem } from '@/redux/crud/selectors';
import { request } from '@/request';
import { valueByString } from '@/utils/helpers';
import useLanguage from '@/locale/useLanguage';

export default function DeleteModal({ config }) {
  const t = useLanguage();
  const dispatch = useDispatch();
  const { current } = useSelector(selectDeletedItem);
  const { state, crudContextAction: actions } = useCrudContext();
  const [saving, setSaving] = useState(false);
  const label = current ? config.entityDisplayLabels.map((key) => valueByString(current, key)).filter(Boolean).join(' ') : '';
  return <Modal title={config.modalTitle || t('delete_confirmation')} open={state.isModalOpen} confirmLoading={saving}
    okButtonProps={{ danger: true, disabled: !current?._id }} okText={t('delete')} cancelText={t('cancel')}
    onCancel={() => { if (!saving) actions.modal.close(); }} onOk={async () => {
      if (!current?._id || saving) return;
      setSaving(true);
      try {
        const response = await request.delete({ entity: config.entity, id: current._id });
        if (response?.success) {
          actions.modal.close(); actions.readBox.close(); actions.panel.close();
          dispatch(crud.resetAction({ actionType: 'delete' }));
          dispatch(crud.list({ entity: config.entity }));
        }
      } finally { setSaving(false); }
    }}>
    <p>{config.deleteMessage || t('are_you_sure_you_want_to_delete')} <strong>{label}</strong></p>
  </Modal>;
}
