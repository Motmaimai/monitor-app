import { useEffect, useState } from 'react';
import { Alert, Button, Form, Space } from 'antd';
import { ArrowLeftOutlined, MailOutlined } from '@ant-design/icons';
import { useNavigate, useParams } from 'react-router-dom';
import AdministrationFrame from '@/components/administration/AdministrationFrame';
import { LoadingState, ErrorState } from '@/components/infra';
import useInfraResource from '@/components/infra/useInfraResource';
import { request } from '@/request';
import useLanguage from '@/locale/useLanguage';
import EmailForm from './componenets/EmailForm';

function Editor({ record }) {
  const t = useLanguage();
  const navigate = useNavigate();
  const [form] = Form.useForm();
  const [saving, setSaving] = useState(false);
  const [failed, setFailed] = useState(false);
  useEffect(() => { form.setFieldsValue(record); }, [form, record]);
  return <Form form={form} layout="vertical" onFinish={async (values) => {
    setSaving(true); setFailed(false);
    try {
      const response = await request.update({ entity: 'email', id: record._id, jsonData: values });
      if (response?.success) navigate(`/email/read/${record._id}`);
      else setFailed(true);
    } finally { setSaving(false); }
  }}>
    {failed && <Alert showIcon type="error" message={t('admin_save_failed')} style={{ marginBottom: 16 }} />}
    <EmailForm current={record} />
    <Form.Item className="admin-form-actions"><Space><Button type="primary" htmlType="submit" loading={saving}>{t('save')}</Button><Button disabled={saving} onClick={() => navigate('/email')}>{t('cancel')}</Button></Space></Form.Item>
  </Form>;
}
export default function UpdateEmailModule({ config }) {
  const t = useLanguage();
  const navigate = useNavigate();
  const { id } = useParams();
  const resource = useInfraResource(`email/read/${encodeURIComponent(id)}`);
  return <AdministrationFrame title={config.PANEL_TITLE} subtitle={resource.data?.emailName} icon={<MailOutlined />}
    extra={<Button icon={<ArrowLeftOutlined />} onClick={() => navigate('/email')}>{t('admin_back_to_list')}</Button>}>
    <div className="admin-workspace">{resource.loading ? <LoadingState /> : resource.error ? <ErrorState onRetry={resource.refresh} /> : <Editor key={id} record={resource.data} />}</div>
  </AdministrationFrame>;
}
