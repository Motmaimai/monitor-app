import { Descriptions, Tabs } from 'antd';
import useLanguage from '@/locale/useLanguage';

export default function EmailPreview({ record }) {
  const t = useLanguage();
  const html = `<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; img-src data:"><style>body{font:14px/1.6 system-ui;padding:20px;color:#1f2937;overflow-wrap:anywhere}</style>${record?.emailBody || ''}`;
  return <>
    <Descriptions size="small" bordered column={1} items={[{ key: 'name', label: t('Template'), children: record?.emailName }, { key: 'subject', label: t('Subject'), children: record?.emailSubject }]} />
    <Tabs style={{ marginTop: 16 }} items={[
      { key: 'preview', label: t('admin_email_preview'), children: <iframe className="admin-email-preview" title={t('admin_email_preview')} sandbox="" referrerPolicy="no-referrer" srcDoc={html} /> },
      { key: 'source', label: 'HTML', children: <pre style={{ whiteSpace: 'pre-wrap', overflowWrap: 'anywhere', maxHeight: 500, overflow: 'auto' }}>{record?.emailBody}</pre> },
    ]} />
  </>;
}
