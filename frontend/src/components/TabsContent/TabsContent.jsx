import { Tabs } from 'antd';
import { SettingOutlined } from '@ant-design/icons';
import AdministrationFrame from '@/components/administration/AdministrationFrame';
import useLanguage from '@/locale/useLanguage';

export default function TabsContent({ content, pageTitle, activeKey, onChange }) {
  const t = useLanguage();
  return <AdministrationFrame title={pageTitle} subtitle={t('admin_workspace_caption')} icon={<SettingOutlined />}>
    <div className="admin-workspace"><Tabs activeKey={activeKey} onChange={onChange} destroyInactiveTabPane items={content.map((item, index) => ({
      key: String(item.key || index), label: <span>{item.icon} {item.label}</span>, children: <div className="admin-settings-panel">{item.children}</div>,
    }))} /></div>
  </AdministrationFrame>;
}
