import { useLayoutEffect, useState } from 'react';

import { Layout } from 'antd';

import HeaderContent from '@/apps/components/HeaderContent';
import AppSider from '@/apps/components/AppSider';

import { useDispatch } from 'react-redux';
import { settingsAction } from '@/redux/settings/actions';

import AppRouter from '@/router/AppRouter';

import { MonitorContextProvider } from '@/context/monitor';

const SIDER_KEY = 'sider-collapsed';

const readCollapsed = () => {
  try {
    return window.localStorage.getItem(SIDER_KEY) === '1';
  } catch (e) {
    return false;
  }
};

export default function ErpCrmApp() {
  const { Content, Footer } = Layout;
  const [collapsed, setCollapsed] = useState(readCollapsed);

  const dispatch = useDispatch();
  useLayoutEffect(() => {
    dispatch(settingsAction.list({ entity: 'setting' }));
  }, []);

  const changeCollapsed = (value) => {
    setCollapsed(value);
    try {
      window.localStorage.setItem(SIDER_KEY, value ? '1' : '0');
    } catch (e) {
      // localStorage có thể bị chặn, bỏ qua
    }
  };

  return (
    <MonitorContextProvider>
      <Layout hasSider className="infra-app">
        <AppSider collapsed={collapsed} onCollapse={changeCollapsed} />
        <Layout className="infra-main">
          <HeaderContent collapsed={collapsed} onToggle={() => changeCollapsed(!collapsed)} />
          <Content className="infra-content">
            <AppRouter />
          </Content>
          <Footer className="infra-footer">
            Monitor System ©{new Date().getFullYear()} Created by IT TEAM MCNEX
          </Footer>
        </Layout>
      </Layout>
    </MonitorContextProvider>
  );
}
