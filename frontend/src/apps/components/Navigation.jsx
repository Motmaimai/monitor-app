import { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Avatar, Button, Drawer, Dropdown, Layout, Menu } from 'antd';
import useLanguage from '@/locale/useLanguage';
import { useNavigate } from 'react-router-dom';

import {
  SettingOutlined,
  TeamOutlined,
  SwapOutlined,
  GroupOutlined,
  CloudServerOutlined,
  OrderedListOutlined,
  NotificationOutlined,
  LogoutOutlined,
  HeatMapOutlined,
  VideoCameraOutlined,
  BorderOuterOutlined,
  UserOutlined,
  TableOutlined,
  DatabaseOutlined,
  InfoOutlined,
} from '@ant-design/icons';
import { useSelector } from 'react-redux';
import { selectCurrentAdmin } from '@/redux/auth/selectors';
import { FILE_BASE_URL } from '@/config/serverApiConfig';
import rolesDef from '@/utils/rolesDef';

const { Sider } = Layout;

export default function Navigation() {
  return (
    <>
      <div className="sidebar-wraper" style={{ borderRadius: '50%' }}>
        <Sidebar collapsible={true} />
      </div>
    </>
  );
}

function Sidebar({ collapsible }) {
  let location = useLocation();
  const currentAdmin = useSelector(selectCurrentAdmin);
  const { role } = currentAdmin;
  const translate = useLanguage();
  const navigate = useNavigate();

  const navDefalut = [
    {
      type: 'divider',
    },
    {
      icon: <UserOutlined />,
      key: 'profile',
      label: <Link to={'/profile'}>{translate('profile')}</Link>,
    },
    {
      icon: <LogoutOutlined />,
      key: 'logout',
      label: <Link to={'/logout'}>{translate('logout')}</Link>,
    },
  ];

  const navAdmin = [
    {
      key: 'admin',
      icon: <TeamOutlined />,
      label: <Link to={'/admin'}>{translate('admin')}</Link>,
    },
    {
      label: translate('Settings'),
      key: 'settings',
      icon: <SettingOutlined />,
      children: [
        {
          key: 'alter',
          label: <Link to={'/alter'}>{translate('alter')}</Link>,
        },
        {
          key: 'generalSettings',
          label: <Link to={'/settings'}>{translate('general_settings')}</Link>,
        },
        {
          key: 'emailTemplates',
          label: <Link to={'/email'}>{translate('email_templates')}</Link>,
        },
      ],
    },
  ];

  const navCreate = [
    {
      key: 'server',
      icon: <CloudServerOutlined />,
      label: translate('server'),
      children: [
        {
          key: 'index',
          label: <Link to={'/server'}>{translate('list')}</Link>,
          icon: <OrderedListOutlined />,
        },
        {
          key: 'process',
          label: <Link to={'/server/process'}>{translate('notification')}</Link>,
          icon: <NotificationOutlined />,
        },
      ],
    },
    {
      key: 'ups',
      icon: <GroupOutlined />,
      label: translate('ups'),
      children: [
        {
          key: 'index',
          label: <Link to={'/ups'}>{translate('list')}</Link>,
          icon: <OrderedListOutlined />,
        },
        {
          key: 'notification',
          label: <Link to={'/ups/notification'}>{translate('notification')}</Link>,
          icon: <NotificationOutlined />,
        },
      ],
    },
    {
      key: 'switch',
      icon: <SwapOutlined />,
      label: <Link to={'/switch'}>{translate('switch')}</Link>,
    },
    {
      key: 'nvr',
      icon: <VideoCameraOutlined />,
      label: <Link to={'/nvr'}>{translate('nvr')}</Link>,
    },
    {
      key: 'hub',
      icon: <BorderOuterOutlined />,
      label: <Link to={'/hub'}>{translate('hub')}</Link>,
    },
    {
      key: 'map',
      icon: <HeatMapOutlined />,
      label: <Link to={'/map'}>{translate('map')}</Link>,
    },
    {
      key: 'database',
      icon: <DatabaseOutlined />,
      label: translate('database'),
      children: [
        {
          key: 'table-history',
          icon: <TableOutlined />,
          label: <Link to={'/table-history'}>{translate('table-history')}</Link>,
        },
        {
          key: 'database-history',
          label: <Link to={'/database-history'}>{translate('database-history')}</Link>,
          icon: <DatabaseOutlined />,
        },
        {
          key: 'database-info',
          label: <Link to={'/database-info'}>{translate('database-info')}</Link>,
          icon: <InfoOutlined />,
        },
      ],
    },
  ];

  let items = navDefalut;

  switch (role) {
    case rolesDef.ADMIN:
      // eslint-disable-next-line no-const-assign
      items = [...navAdmin, ...navCreate, ...items];
      break;
    case rolesDef.CREATE_ONLY:
      // eslint-disable-next-line no-const-assign
      items = [...navCreate, ...items];
      break;
    default:
      break;
  }

  return (
    <Dropdown
      menu={{
        items,
      }}
      trigger={['click']}
      placement="bottomRight"
      stye={{ width: '280px', float: 'right' }}
    >
      {/* <Badge dot> */}
      <Avatar
        className="last"
        src={currentAdmin?.photo ? FILE_BASE_URL + currentAdmin?.photo : undefined}
        style={{
          color: '#f56a00',
          backgroundColor: currentAdmin?.photo ? 'none' : '#fde3cf',
          boxShadow: 'rgba(150, 190, 238, 0.35) 0px 0px 10px 2px',
          float: 'right',
          cursor: 'pointer',
        }}
        size="large"
      >
        {currentAdmin?.name?.charAt(0)?.toUpperCase()}
      </Avatar>
      {/* </Badge> */}
    </Dropdown>
  );
}
