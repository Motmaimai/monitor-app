import React, { useState, useEffect } from 'react';
import { Alert, Col, List, Row, Table, Tabs, Tag, Typography } from 'antd';
import { request } from '@/request';
import useLanguage from '@/locale/useLanguage';
import { formatDatetime } from '@/utils/helpers';

const NvrInfo = ({ ip4 }) => {
  const translate = useLanguage();
  const [deviceInfo, setDeviceInfo] = useState([]);
  const [channel, setChannel] = useState([]);
  const [loading, setLoading] = useState(true);
  const [channelDisconnect, setChannelDisconnect] = useState([]);
  const [logs, setLogs] = useState([]);

  const getDeviceInfo = () => {
    setLoading(true);
    let url = `nvr/deviceInfo/${ip4}`;
    request.get({ entity: url }).then((response) => {
      let object = response.result;
      let result = Object.keys(object).map(function (key) {
        return [translate(key), object[key]];
      });
      setDeviceInfo(result);
      setLoading(false);
    });
  };

  const getChannel = () => {
    setLoading(true);
    let url = `nvr/channel/${ip4}`;
    request.get({ entity: url }).then((response) => {
      setChannel(response.result);
      setChannelDisconnect(response.result.filter((data) => !data.status.online));
      setLoading(false);
    });
  };

  const getLog = () => {
    setLoading(true);
    let url = `alert/findIp/${ip4}?items=1440&page=1`;
    request.get({ entity: url }).then((response) => {
      setLogs(response.result || []);
      setLoading(false);
    });
  };
  useEffect(() => {
    getDeviceInfo();
    getChannel();
    getLog();
  }, [ip4]);

  useEffect(() => {
    console.log('channelDisconnect : ', channelDisconnect);
  }, [channelDisconnect]);

  const items = [
    {
      key: '1',
      label: translate('info'),
      children: <Info deviceInfo={deviceInfo} />,
    },
    {
      key: '2',
      label: translate('channel'),
      children: <Channel channel={channel} />,
    },
    {
      key: '3',
      label: translate('log'),
      children: <Log logs={logs} />,
    },
  ];

  return (
    <>
      <Row>
        {channelDisconnect.length > 0 ? (
          <Col span={12}>
            <List
              header={<div>{translate('port_off')}</div>}
              dataSource={channelDisconnect}
              renderItem={(item) => (
                <List.Item>
                  <Typography.Text mark>[{item.status.online ? 'ONLINE' : 'OFF'}]</Typography.Text>
                  <Tag color="red">
                    {item.info.name} - {item.info.sourceInputPortDescriptor.ipAddress}
                  </Tag>
                </List.Item>
              )}
            />
          </Col>
        ) : (
          <></>
        )}

        <Col span={24}>
          <Tabs loading={loading} defaultActiveKey="1" items={items} />
        </Col>
      </Row>
    </>
  );
};

const Info = ({ deviceInfo }) => {
  const translate = useLanguage();

  return (
    <List
      size="small"
      dataSource={deviceInfo}
      renderItem={(item) => (
        <List.Item>
          <Typography.Text mark>[{item[0]}]</Typography.Text>
          <Tag>{item[1]}</Tag>
        </List.Item>
      )}
    />
  );
};

const Channel = ({ channel }) => {
  const translate = useLanguage();

  const columns = [
    {
      title: translate('channel'),
      dataIndex: ['info', 'id'],
      key: 'id',
    },
    {
      title: translate('nvr_name'),
      dataIndex: ['info', 'name'],
      key: 'name',
    },
    {
      title: translate('ip_address'),
      dataIndex: ['info', 'sourceInputPortDescriptor', 'ipAddress'],
      key: 'ip_address',
    },
    {
      title: translate('status'),
      dataIndex: ['status', 'online'],
      key: 'status',
      render: (text) => {
        return <Tag color={text ? 'green' : 'red'}>{text ? 'Online' : 'Off'}</Tag>;
      },
    },
  ];

  return (
    <div>
      <Table size="small" dataSource={channel} columns={columns} />
    </div>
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

export default NvrInfo;
