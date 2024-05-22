import React, { useState, useEffect } from 'react';
import { Badge, Col, List, Row, Table, Tabs, Tag, Typography } from 'antd';
import { request } from '@/request';
import useLanguage from '@/locale/useLanguage';

const NvrInfo = ({ ip4 }) => {
  const translate = useLanguage();

  const items = [
    {
      key: '1',
      label: 'Tab 1',
      children: 'Content of Tab Pane 1',
    },
    {
      key: '2',
      label: 'Tab 2',
      children: 'Content of Tab Pane 2',
    },
    {
      key: '3',
      label: 'Tab 3',
      children: 'Content of Tab Pane 3',
    },
  ];

  return (
    <>
      <Row>
        <Col span={12}>
          <Info ip4={ip4} />
        </Col>
        <Col span={12}>
          <Channel ip4={ip4} />
        </Col>
        <Col span={12}>
          <Tabs defaultActiveKey="1" items={items} />
        </Col>
      </Row>
    </>
  );
};

const Info = ({ ip4 }) => {
  const translate = useLanguage();
  const [deviceInfo, setDeviceInfo] = useState([]);
  const [loading, setLoading] = useState(true);

  const getDeviceInfo = () => {
    setLoading(true);
    let url = `nvr/deviceInfo/${ip4}`;
    request.get({ entity: url }).then((response) => {
      let object = response.result;
      let result = Object.keys(object).map(function (key) {
        return [key, object[key]];
      });
      setDeviceInfo(result);
      setLoading(false);
    });
  };

  useEffect(() => {
    getDeviceInfo();
  }, [ip4]);

  return (
    <List
      size="small"
      header={<div>{translate('nvr_info')}</div>}
      loading={loading}
      dataSource={deviceInfo}
      renderItem={(item) => (
        <List.Item>
          <Typography.Text mark>[{item[0].toUpperCase()}]</Typography.Text>
          <Tag>{item[1]}</Tag>
        </List.Item>
      )}
    />
  );
};

const Channel = ({ ip4 }) => {
  const translate = useLanguage();
  const [channel, setChannel] = useState([]);
  const [loading, setLoading] = useState(true);

  const columns = [
    {
      title: translate('id'),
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
  ];

  const getChannel = () => {
    setLoading(true);
    let url = `nvr/channel/${ip4}`;
    request.get({ entity: url }).then((response) => {
      setChannel(response.result);
      console.log('Response : ', response.result);
      setLoading(false);
    });
  };

  useEffect(() => {
    getChannel();
  }, [ip4]);

  return (
    <div>
      <Table dataSource={channel} columns={columns} />
      {/* <Badge.Ribbon text="PORT NVR" color="blue">
        <List
          size="small"
          header={<div>{translate('chanel')}</div>}
          loading={loading}
          dataSource={channel}
          renderItem={(item) => (
            <List.Item>
              <Typography.Text mark>[{item.status ? 'ONLINE' : 'OFF'}]</Typography.Text>
              <Tag color={item.status ? 'green' : 'red'}>{item.text}</Tag>
            </List.Item>
          )}
          pagination={{
            onChange: (page) => {
              console.log(page);
            },
            pageSize: 10,
            showSizeChanger: false,
          }}
        />
      </Badge.Ribbon> */}
    </div>
  );
};
export default NvrInfo;
