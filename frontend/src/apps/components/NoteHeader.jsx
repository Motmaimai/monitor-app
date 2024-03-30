import React, { useEffect, useState } from 'react';
import { Switch, Tabs, Tooltip } from 'antd';
import useLanguage from '@/locale/useLanguage';
import { useMonitorContext } from '@/context/monitor';

export default function NoteHeader() {
  const translate = useLanguage();
  const { monitorContextAction } = useMonitorContext();
  const { isAuto } = monitorContextAction;
  const handIsAuto = (checked) => {
    if (checked) {
      isAuto.start();
    } else {
      isAuto.stop();
    }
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
              <span>{translate('normal')}</span>
            </div>
            <div className="list-note-point">
              <Tooltip title="Time ping >= 300ms">
                <div className="note-point warning"></div>
              </Tooltip>
              <span>{translate('warning')}</span>
            </div>
            <div className="list-note-point">
              <Tooltip title="Ping disconnect">
                <div className="note-point disconnect"></div>
              </Tooltip>
              <span>{translate('disconnect')}</span>
            </div>
          </div>
          <div className="group">
            <Switch
              checkedChildren={translate('auto')}
              unCheckedChildren={translate('not_auto')}
              onChange={handIsAuto}
            />
          </div>
        </div>
      </div>
    </>
  );
}
