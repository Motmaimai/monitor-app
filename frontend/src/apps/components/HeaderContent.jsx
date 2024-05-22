import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Layout, Menu, Avatar, Dropdown } from 'antd';
import { DashboardOutlined, SlidersOutlined, WindowsOutlined } from '@ant-design/icons';

import useLanguage from '@/locale/useLanguage';
import NoteHeader from './NoteHeader';
import Navigation from './Navigation';
import SelectLanguage from '@/components/SelectLanguage';

export default function HeaderContent() {
  const { Header } = Layout;

  const translate = useLanguage();

  const items = [
    {
      key: 'dashboard_it_room',
      icon: <DashboardOutlined />,
      label: <Link to={'/'}>Dashboard - IT Room</Link>,
    },
    {
      key: 'network',
      icon: <SlidersOutlined />,
      label: <Link to={'/network'}>IT System</Link>,
    },
    {
      key: 'devices',
      icon: <WindowsOutlined />,
      label: <Link to={'/device'}>{translate('Devices')}</Link>,
    },
  ];
  return (
    <Header
      style={{
        display: 'flex',
        alignItems: 'center',
      }}
    >
      <Menu
        theme="dark"
        mode="horizontal"
        defaultSelectedKeys={['2']}
        items={items}
        style={{
          flex: 1,
          minWidth: 0,
        }}
      />
      <NoteHeader />
      <div style={{ alignItems: 'center', marginRight: '10px' }}>
        <SelectLanguage />
      </div>
      <Navigation />
    </Header>
  );
}
