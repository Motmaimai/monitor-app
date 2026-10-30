import { Breadcrumb, Button, Layout, theme } from 'antd';
import { Link, useLocation } from 'react-router-dom';
import { MenuFoldOutlined, MenuUnfoldOutlined } from '@ant-design/icons';
import useLanguage from '@/locale/useLanguage';
import { navTrail } from '@/apps/navigation';
import NoteHeader from './NoteHeader';
import Navigation from './Navigation';
import Notification from './Notification';
import SelectLanguage from '@/components/SelectLanguage';

const { Header } = Layout;

export default function HeaderContent({ collapsed, onToggle }) {
  const translate = useLanguage();
  const { token } = theme.useToken();
  const location = useLocation();

  const trail = navTrail(location.pathname).map((t, i, arr) => ({
    key: t.key,
    title:
      t.path && i < arr.length - 1 ? (
        <Link to={t.path}>{translate(t.label)}</Link>
      ) : t.raw ? (
        t.label
      ) : (
        translate(t.label)
      ),
  }));

  return (
    <Header
      className="infra-header"
      style={{ background: token.colorBgContainer, borderBottom: `1px solid ${token.colorBorderSecondary}` }}
    >
      <Button
        type="text"
        icon={collapsed ? <MenuUnfoldOutlined /> : <MenuFoldOutlined />}
        onClick={onToggle}
        aria-label="toggle sidebar"
      />
      <Breadcrumb className="infra-breadcrumb" items={trail} />
      <div className="infra-header-right">
        <NoteHeader />
        <Notification />
        <span className="infra-hide-sm">
          <SelectLanguage />
        </span>
        <Navigation />
      </div>
    </Header>
  );
}
