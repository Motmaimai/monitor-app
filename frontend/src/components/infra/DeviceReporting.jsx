import { useEffect, useState } from 'react';
import { Switch, Tooltip } from 'antd';
import { useSelector } from 'react-redux';
import { selectCurrentAdmin } from '@/redux/auth/selectors';
import { request } from '@/request';
import useLanguage from '@/locale/useLanguage';

export default function DeviceReporting({ entity, device }) {
  const t = useLanguage();
  const admin = useSelector(selectCurrentAdmin);
  const editable = ['admin', 'staffAdmin', 'staff'].includes(admin?.role);
  const [checked, setChecked] = useState(Boolean(device.isReport));
  const [saving, setSaving] = useState(false);
  useEffect(() => setChecked(Boolean(device.isReport)), [device._id, device.isReport]);
  return <Tooltip title={t(editable ? 'is_report' : 'detail_read_only')}><Switch size="small" checked={checked} disabled={!editable} loading={saving}
    onChange={async (value) => {
      setSaving(true);
      const response = await request.update({ entity, id: device._id, jsonData: { isReport: value } });
      if (response?.success) setChecked(value);
      setSaving(false);
    }} /></Tooltip>;
}
