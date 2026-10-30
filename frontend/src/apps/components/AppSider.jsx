import { useEffect, useMemo, useState } from 'react';
import { Layout, Menu, theme } from 'antd';
import { Link, useLocation } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { selectCurrentAdmin } from '@/redux/auth/selectors';
import useLanguage from '@/locale/useLanguage';
import { allowedGroups, matchNav } from '@/apps/navigation';
import logoIcon from '@/style/images/logo-icon.svg';

const { Sider } = Layout;

export default function AppSider({ collapsed, onCollapse }) {
  const translate = useLanguage();
  const { token } = theme.useToken();
  const location = useLocation();
  const { role } = useSelector(selectCurrentAdmin) || {};

  const groups = useMemo(() => allowedGroups(role), [role]);
  const active = matchNav(location.pathname);
  const [openKeys, setOpenKeys] = useState(active?.parent ? [active.parent.key] : []);

  useEffect(() => {
    if (active?.parent && !collapsed) {
      setOpenKeys((keys) => (keys.includes(active.parent.key) ? keys : [...keys, active.parent.key]));
    }
  }, [active?.parent?.key, collapsed]);

  const toItem = (item) => {
    const Icon = item.icon;
    if (item.children) {
      return {
        key: item.key,
        icon: <Icon />,
        label: translate(item.label),
        children: item.children.map(toItem),
      };
    }
    return {
      key: item.key,
      icon: <Icon />,
      label: <Link to={item.key}>{translate(item.label)}</Link>,
    };
  };

  const items = groups.map((g) => ({
    type: 'group',
    key: g.key,
    label: collapsed ? null : translate(g.label),
    children: g.items.map(toItem),
  }));

  return (
    <Sider
      className="infra-sider"
      width={232}
      collapsedWidth={64}
      collapsible
      collapsed={collapsed}
      onCollapse={onCollapse}
      breakpoint="lg"
      trigger={null}
      style={{ borderRight: `1px solid ${token.colorBorderSecondary}` }}
    >
      <Link to="/overview" className="infra-brand" style={{ color: token.colorText }}>
        <img src={logoIcon} alt="" width={26} height={26} />
        {!collapsed && <span>IT Monitor</span>}
      </Link>
      <div className="infra-sider-scroll">
        <Menu
          mode="inline"
          inlineIndent={14}
          selectedKeys={active ? [active.key] : []}
          openKeys={collapsed ? undefined : openKeys}
          onOpenChange={setOpenKeys}
          items={items}
          style={{ borderInlineEnd: 'none', background: 'transparent' }}
        />
      </div>
    </Sider>
  );
}
