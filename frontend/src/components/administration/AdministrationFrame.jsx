import { theme } from 'antd';
import PageHeader from '@/components/infra/PageHeader';
import './administration.css';

export default function AdministrationFrame({ children, title, subtitle, icon, extra, className = '' }) {
  const { token } = theme.useToken();
  return <section className={`admin-surface ${className}`} style={{
    '--admin-bg': token.colorBgContainer, '--admin-line': token.colorBorderSecondary,
    '--admin-muted': token.colorTextSecondary, '--admin-fill': token.colorFillQuaternary,
    '--admin-text': token.colorText,
  }}>
    {title && <PageHeader title={title} subtitle={subtitle} icon={icon} extra={extra} />}
    {children}
  </section>;
}
