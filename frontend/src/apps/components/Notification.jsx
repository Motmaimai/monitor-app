import React, { useEffect, useState } from 'react';
import { Alert, Button, Divider, FloatButton, Modal } from 'antd';
import useLanguage from '@/locale/useLanguage';
import { QuestionCircleOutlined, ReloadOutlined } from '@ant-design/icons';
import { useDispatch, useSelector } from 'react-redux';
import { monitor } from '@/redux/monitor/actions';
import { selectListItems } from '@/redux/monitor/selectors';
import { formatDatetime } from '@/utils/helpers';
import { useMonitorContext } from '@/context/monitor';
import { request } from '@/request';

export default function Notification() {
  const translate = useLanguage();
  const dispatch = useDispatch();
  const [isOpen, setIsOpen] = useState(false);
  const [count, setCount] = useState(0);
  const [items, setItems] = useState(0);
  const { state, monitorContextAction } = useMonitorContext();
  const { isAuto, isFullScreen } = state;
  const [html, setHtml] = useState();
  const entity = 'alert';

  const getAlert = () => {
    let url = `alert/list?isView=false`;
    request.get({ entity: url }).then((response) => {
      setItems(response.result || []);
      setCount(response.pagination.count);
    });
  };

  const handClick = () => {
    setIsOpen(true);
  };

  const handClose = (log) => {
    setCount(count - 1);
    dispatch(monitor.update({ entity, id: log._id, jsonData: { isView: true } }));
  };

  const handConfirmAll = (logs) => {
    logs.forEach((log) => {
      dispatch(monitor.update({ entity, id: log._id, jsonData: { isView: true } }));
    });
    setCount(0);
  };

  useEffect(() => {
    getAlert();
  }, []);

  useEffect(() => {
    let html = [];
    if (items.length > 0) {
      items.forEach((log) => {
        let message = `${log?.status?.toUpperCase()} : ${formatDatetime(log.created)} IP : ${
          log.ping.host
        } ${log.ping.alive ? 'connect' : 'disconnect'}`;

        html.push(
          <>
            <Alert
              className="break-spaces"
              message={message}
              type={log.status}
              closable
              onClose={(e) => {
                handClose(log);
              }}
            />
            <Divider />
          </>
        );
      });
      setHtml(html);
    }
  }, [items]);

  useEffect(() => {
    if (isAuto) {
      const intervalId = setInterval(() => {
        getAlert();
      }, 1000 * 5); // in milliseconds
      return () => clearInterval(intervalId);
    }
  }, [isAuto]);

  return (
    <>
      <FloatButton.Group shape="circle">
        <FloatButton
          onClick={handClick}
          badge={{ count: count }}
          icon={<QuestionCircleOutlined />}
        />
      </FloatButton.Group>
      <Modal
        width={800}
        open={isOpen}
        onOk={() => {
          setIsOpen(false);
          handConfirmAll(items);
        }}
        onCancel={() => {
          setIsOpen(false);
        }}
        okText={translate('confirm_all')}
        title={translate('top_10_notification')}
        footer={(_, { OkBtn, CancelBtn }) => (
          <>
            <CancelBtn />
            <Button
              onClick={() => {
                getAlert();
              }}
              icon={<ReloadOutlined />}
            >
              {translate('load')}
            </Button>
            <OkBtn />
          </>
        )}
      >
        {html}
      </Modal>
    </>
  );
}
