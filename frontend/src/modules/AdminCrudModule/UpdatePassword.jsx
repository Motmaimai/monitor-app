import { useState } from 'react';
import { Button, Form, Input, Space } from 'antd';
import { useSelector } from 'react-redux';
import { selectUpdatedItem } from '@/redux/crud/selectors';
import { useCrudContext } from '@/context/crud';
import { request } from '@/request';
import useLanguage from '@/locale/useLanguage';

export default function UpdatePassword() {
  const t = useLanguage();
  const { current } = useSelector(selectUpdatedItem);
  const { crudContextAction: actions } = useCrudContext();
  const [form] = Form.useForm();
  const [saving, setSaving] = useState(false);
  return <Form form={form} layout="vertical" onFinish={async (values) => {
    if (!current?._id) return;
    setSaving(true);
    try {
      const response = await request.patch({ entity: `admin/password-update/${current._id}`, jsonData: values });
      if (response?.success) { form.resetFields(); actions.readBox.open(); }
    } finally { setSaving(false); }
  }}>
    <Form.Item label={t('New Password')} name="password" rules={[{ required: true, len: 8 }]}><Input.Password autoComplete="new-password" /></Form.Item>
    <Form.Item className="admin-form-actions"><Space><Button type="primary" htmlType="submit" loading={saving}>{t('save')}</Button><Button disabled={saving} onClick={() => actions.readBox.open()}>{t('cancel')}</Button></Space></Form.Item>
  </Form>;
}
