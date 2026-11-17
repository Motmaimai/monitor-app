import { Button, Form, Space, Tag, Typography, theme } from 'antd';
import { ArrowLeftOutlined, SaveOutlined, CloudServerOutlined, ThunderboltOutlined, ApartmentOutlined, VideoCameraOutlined, ClusterOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import useLanguage from '@/locale/useLanguage';
import PageHeader from './PageHeader';
import './editor.css';

const icons = { server: CloudServerOutlined, ups: ThunderboltOutlined, switch: ApartmentOutlined, nvr: VideoCameraOutlined, hub: ClusterOutlined };

export default function InfrastructureEditor({ config, editing = false, current, form, busy, onFinish, onValuesChange, children }) {
  const t = useLanguage();
  const navigate = useNavigate();
  const { token } = theme.useToken();
  const Icon = icons[config.entity];
  const cancel = () => navigate(`/${config.entity}`);
  const actions = <Space><Button onClick={cancel} disabled={busy}>{t('cancel')}</Button><Button type="primary" icon={<SaveOutlined />} loading={busy} onClick={() => form.submit()}>{t('save')}</Button></Space>;
  return <section className="infra-editor" style={{ '--editor-bg': token.colorBgContainer, '--editor-border': token.colorBorderSecondary, '--editor-muted': token.colorTextSecondary, '--editor-fill': token.colorFillQuaternary }}>
    <div className="infra-editor-heading">
      <Button type="text" icon={<ArrowLeftOutlined />} onClick={cancel} aria-label={t('back')} disabled={busy} />
      <div className="infra-editor-heading-content"><PageHeader icon={Icon && <Icon />} title={editing ? `${t('edit')} ${config.PANEL_TITLE}` : config.ADD_NEW_ENTITY} subtitle={t(editing ? 'editor_edit_description' : 'editor_create_description')} extra={actions} />
        <Space wrap size={8}><Tag color={editing ? 'blue' : 'default'}>{t(editing ? 'edit' : 'new')}</Tag><Typography.Text type="secondary">{editing ? current?.title || current?.ip4 : t('editor_required_hint')}</Typography.Text></Space>
      </div>
    </div>
    <Form className="infra-editor-form" form={form} size="middle" layout="vertical" onFinish={onFinish} onValuesChange={onValuesChange} disabled={busy} scrollToFirstError={{ block: 'center' }} requiredMark>
      <div className="infra-editor-sections">{children}</div>
      <div className="infra-editor-footer"><Typography.Text type="secondary">{t('editor_save_hint')}</Typography.Text>{actions}</div>
    </Form>
  </section>;
}
