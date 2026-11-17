import { Typography } from 'antd';
export default function SetingsSection({ title, description, children }) {
  return <section><div style={{ marginBottom: 18 }}><Typography.Title level={5} style={{ margin: '0 0 4px' }}>{title}</Typography.Title><Typography.Text type="secondary">{description}</Typography.Text></div>{children}</section>;
}
