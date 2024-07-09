import { useLayoutEffect } from 'react';

import { Layout } from 'antd';

import HeaderContent from '@/apps/components/HeaderContent';

import { useDispatch } from 'react-redux';
import { settingsAction } from '@/redux/settings/actions';

import AppRouter from '@/router/AppRouter';

import { MonitorContextProvider } from '@/context/monitor';
import Notification from '@/apps/components/Notification';

export default function ErpCrmApp() {
  const { Content, Footer } = Layout;

  const dispatch = useDispatch();
  useLayoutEffect(() => {
    dispatch(settingsAction.list({ entity: 'setting' }));
  }, []);

  return (
    <MonitorContextProvider>
      <Layout>
        <HeaderContent />
        <Content
          style={{
            padding: '0 48px',
          }}
        >
          <AppRouter />
        </Content>
        <Notification />
        <Footer
          style={{
            textAlign: 'center',
          }}
        >
          Monitor System ©{new Date().getFullYear()} Created by IT TEAM MCNext
        </Footer>
      </Layout>
    </MonitorContextProvider>
  );
}
