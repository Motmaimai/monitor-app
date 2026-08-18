import React, { useEffect, useState } from 'react';
import { Button, Switch, Tabs, Tooltip } from 'antd';
import useLanguage from '@/locale/useLanguage';
import { useMonitorContext } from '@/context/monitor';
import { FullscreenOutlined } from '@ant-design/icons';
import { Typography } from 'antd';
const { Text } = Typography;

export default function NoteHeader() {
  const translate = useLanguage();
  const { monitorContextAction } = useMonitorContext();
  const { isAuto, isFullScreen, theme } = monitorContextAction;
  const handIsAuto = (checked) => {
    if (checked) {
      isAuto.start();
    } else {
      isAuto.stop();
    }
  };

  const handSwitchTheme = (checked) => {
    if (checked) {
      theme.light();
    } else {
      theme.dark();
    }
  };

  const handIsFullScreen = () => {
    isFullScreen.start();
  };

  return (
    <>
      <div className="note-layout">
        <div className="note-right">
          <div className="group">
            <div className="list-note-point">
              <Tooltip title="Time ping < 300ms">
                <div className="note-point normal"></div>
              </Tooltip>
              <Text type="secondary">{translate('normal')}</Text>
            </div>
            <div className="list-note-point">
              <Tooltip title="Time ping >= 300ms">
                <div className="note-point warning"></div>
              </Tooltip>
              <Text type="secondary">{translate('warning')}</Text>
            </div>
            <div className="list-note-point">
              <Tooltip title="Ping disconnect">
                <div className="note-point disconnect"></div>
              </Tooltip>
              <Text type="secondary">{translate('disconnect')}</Text>
            </div>
          </div>
          <div className="group">
            <Switch
              checkedChildren={translate('auto')}
              unCheckedChildren={translate('not_auto')}
              onChange={handIsAuto}
              defaultChecked={isAuto}
            />
            <Switch
              checkedChildren={translate('light')}
              unCheckedChildren={translate('dark')}
              onChange={handSwitchTheme}
              defaultChecked={theme === 'LIGHT'}
            />
            <Button
              type="dashed"
              onClick={handIsFullScreen}
              icon={<FullscreenOutlined />}
              style={{ marginLeft: '10px' }}
            ></Button>
          </div>
        </div>
      </div>
    </>
  );
}
