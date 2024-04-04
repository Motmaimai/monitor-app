import React, { useCallback, useEffect, useState } from 'react';
import { Button, Flex, Tabs } from 'antd';
import useLanguage from '@/locale/useLanguage';
import { DashboardLayout } from '@/layout';
import DashboardMap from './components/Map/DashboardMap';
import { FullscreenOutlined } from '@ant-design/icons';
import { FullScreen, useFullScreenHandle } from 'react-full-screen';
import { useMonitorContext } from '@/context/monitor';

export default function DashboardModule() {
  const translate = useLanguage();
  const handle = useFullScreenHandle();
  const { state, monitorContextAction } = useMonitorContext();
  const { isFullScreen } = state;

  useEffect(() => {
    if (isFullScreen) {
      handle.enter();
    }
  }, [isFullScreen]);

  const reportChange = useCallback(
    (state, handle) => {
      if (handle === handle) {
        if (!state) {
          monitorContextAction.isFullScreen.stop();
        }
      }
    },
    [handle]
  );
  return (
    <>
      <DashboardLayout>
        <FullScreen handle={handle} onChange={reportChange}>
          <DashboardMap />
        </FullScreen>
      </DashboardLayout>
    </>
  );
}
