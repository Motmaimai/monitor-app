import { useLayoutEffect } from 'react';

import { Layout, Menu } from 'antd';

import { useAppContext } from '@/context/appContext';

import Navigation from '@/apps/components/Navigation';
import HeaderContent from '@/apps/components/HeaderContent';

import { useDispatch } from 'react-redux';
import { settingsAction } from '@/redux/settings/actions';

import AppRouter from '@/router/AppRouter';

import useIsMobile from '@/hooks/useIsMobile';
import { MonitorContextProvider } from '@/context/monitor';

export default function ErpCrmApp() {
  const { Content, Footer } = Layout;

  const isMobile = useIsMobile();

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
        <Footer
          style={{
            textAlign: 'center',
          }}
        >
          IT TEAM Design ©{new Date().getFullYear()} Created by Monitor
        </Footer>
      </Layout>
    </MonitorContextProvider>
  );
}
