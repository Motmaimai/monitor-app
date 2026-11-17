import { Button } from 'antd';
import { ArrowLeftOutlined, EditOutlined, MailOutlined } from '@ant-design/icons';
import { useNavigate, useParams } from 'react-router-dom';
import AdministrationFrame from '@/components/administration/AdministrationFrame';
import EmailPreview from '@/components/administration/EmailPreview';
import { LoadingState, ErrorState } from '@/components/infra';
import useInfraResource from '@/components/infra/useInfraResource';
import useLanguage from '@/locale/useLanguage';

export default function ReadEmailModule({ config }) {
  const t = useLanguage();
  const navigate = useNavigate();
  const { id } = useParams();
  const resource = useInfraResource(`email/read/${encodeURIComponent(id)}`);
  return <AdministrationFrame title={config.PANEL_TITLE} subtitle={resource.data?.emailName} icon={<MailOutlined />}
    extra={<><Button icon={<ArrowLeftOutlined />} onClick={() => navigate('/email')}>{t('admin_back_to_list')}</Button><Button type="primary" icon={<EditOutlined />} disabled={!resource.data} onClick={() => navigate(`/email/update/${id}`)}>{t('edit')}</Button></>}>
    <div className="admin-workspace">{resource.loading ? <LoadingState /> : resource.error ? <ErrorState onRetry={resource.refresh} /> : <EmailPreview record={resource.data} />}</div>
  </AdministrationFrame>;
}
