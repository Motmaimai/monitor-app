import { useEffect, useState } from 'react';
import { Switch } from 'antd';
import { useDispatch, useSelector } from 'react-redux';
import { selectCurrentAdmin } from '@/redux/auth/selectors';
import { selectListItems } from '@/redux/crud/selectors';
import { crud } from '@/redux/crud/actions';
import { request } from '@/request';
import { listOptions, roleActions } from './tableHelpers';

export default function RecordToggle({ entity, record, field }) {
  const admin = useSelector(selectCurrentAdmin);
  const { result } = useSelector(selectListItems);
  const dispatch = useDispatch();
  const [checked, setChecked] = useState(Boolean(record[field]));
  const [saving, setSaving] = useState(false);
  useEffect(() => setChecked(Boolean(record[field])), [record, field]);
  return <Switch size="small" checked={checked} loading={saving} disabled={!roleActions(admin?.role).edit} onChange={async (value) => {
    setSaving(true);
    try {
      const response = await request.update({ entity, id: record._id, jsonData: { [field]: value } });
      if (response?.success) {
        setChecked(value);
        dispatch(crud.list({ entity, options: listOptions(result?.pagination) }));
      }
    } finally { setSaving(false); }
  }} />;
}
