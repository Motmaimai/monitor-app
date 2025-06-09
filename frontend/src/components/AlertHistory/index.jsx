import React, { useState, useEffect } from 'react';
import { Alert, Col, Row, Tabs } from 'antd';
import { request } from '@/request';
import useLanguage from '@/locale/useLanguage';
import { formatDatetime } from '@/utils/helpers';

const AlertHistory = ({ ip4 }) => {
  const translate = useLanguage();
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);

  const getLog = () => {
    setLoading(true);
    let url = `alert/findIp/${ip4}`;
    request.get({ entity: url }).then((response) => {
      setLogs(response.result || []);
      setLoading(false);
    });
  };

  useEffect(() => {
    getLog();
  }, [ip4]);

  const items = [
    {
      key: '1',
      label: translate('log'),
      children: <Log logs={logs} />,
    },
  ];

  return (
    <>
      <Row>
        <Col span={24}>
          <Tabs loading={loading} defaultActiveKey="1" items={items} />
        </Col>
      </Row>
    </>
  );
};

const Log = ({ logs }) => {
  const translate = useLanguage();
  const html = [];
  logs.forEach((log) => {
    let message = `${log.status.toUpperCase()} : ${formatDatetime(log.created)}`;
    let description = `Status : ${log.status}
     ${log.ping.output} 
    `;
    html.push(
      <Alert
        className="break-spaces alert-history"
        message={message}
        description={description}
        type={log.status}
        showIcon
      />
    );
  });
  return <div className="list-alert-history">{html}</div>;
};

export default AlertHistory;
