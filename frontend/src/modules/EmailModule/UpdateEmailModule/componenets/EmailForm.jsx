import { Form, Input, Space, Typography } from 'antd';
import ReactQuill from 'react-quill';
import 'react-quill/dist/quill.snow.css';
import useLanguage from '@/locale/useLanguage';

export default function EmailForm({ current = null }) {
  const t = useLanguage();
  const form = Form.useFormInstance();
  const stored = Form.useWatch('emailVariables', { form, preserve: true });
  const variables = stored || current?.emailVariables || [];
  return <div className="admin-email-editor">
    {variables.length > 0 && <div className="admin-email-variables"><Typography.Text type="secondary">{t('Available Variables')}</Typography.Text>
      <Space wrap style={{ marginTop: 8 }}>{variables.map((variable) => <Typography.Text key={String(variable)} code copyable>{typeof variable === 'string' ? (variable.startsWith('{{') ? variable : `{{${variable}}}`) : String(variable)}</Typography.Text>)}</Space>
    </div>}
    <Form.Item label={t('Subject')} name="emailSubject"><Input /></Form.Item>
    <Form.Item label={t('email Content')} name="emailBody"><ReactQuill theme="snow" /></Form.Item>
    <Typography.Paragraph type="secondary" style={{ fontSize: 12 }}>{t('To write a variable name use the convention')} {'{{variable}}'}</Typography.Paragraph>
  </div>;
}
