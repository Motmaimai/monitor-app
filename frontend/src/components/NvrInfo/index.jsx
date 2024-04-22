import React, { useState, useEffect } from 'react';
import { Table, Tabs, Tag } from 'antd';
import { request } from '@/request';
import useLanguage from '@/locale/useLanguage';

const NvrInfo = ({ ip4 }) => {
  const translate = useLanguage();
  const [items, setItems] = useState([]);
  const onChange = (key) => {
    console.log(key);
  };

  useEffect(() => {
    const items = [
      {
        key: '1',
        label: translate('info'),
        children: <Info ip4={ip4} />,
      },
      {
        key: '2',
        label: translate('channel'),
        children: <Channel ip4={ip4} />,
      },
    ];
    setItems(items);
  }, [ip4]);

  return (
    <>
      <Tabs defaultActiveKey="1" items={items} onChange={onChange} />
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
      setDeviceInfo([response.result]);
      setLoading(false);
    });
  };

  useEffect(() => {
    getDeviceInfo();
  }, [ip4]);

  return (
    <Table
      bordered={true}
      size="small"
      dataSource={deviceInfo}
      pagination={false}
      scroll={{ x: 400 }}
      loading={loading}
    >
      <Table.Column key="deviceName" title={translate('device_name')} dataIndex="deviceName" />
      <Table.Column key="deviceID" title={translate('device_id')} dataIndex="deviceID" />
      <Table.Column key="model" title={translate('model')} dataIndex="model" />
      <Table.Column
        key="serialNumber"
        title={translate('serial_number')}
        dataIndex="serialNumber"
      />
      <Table.Column key="macAddress" title={translate('mac_address')} dataIndex="macAddress" />
      <Table.Column
        key="firmwareVersion"
        title={translate('firmware_version')}
        dataIndex="firmwareVersion"
      />
      <Table.Column
        key="firmwareReleasedDate"
        title={translate('firmware_released_date')}
        dataIndex="firmwareReleasedDate"
      />
      <Table.Column
        key="encoderVersion"
        title={translate('encoder_version')}
        dataIndex="encoderVersion"
      />
      <Table.Column
        key="encoderReleasedDate"
        title={translate('encoder_released_date')}
        dataIndex="encoderReleasedDate"
      />
      <Table.Column key="deviceType" title={translate('device_type')} dataIndex="deviceType" />
      <Table.Column
        key="telecontrolID"
        title={translate('telecontrol_id')}
        dataIndex="telecontrolID"
      />
    </Table>
  );
};

const Channel = ({ ip4 }) => {
  const translate = useLanguage();
  const [channel, setChannel] = useState([]);
  const [loading, setLoading] = useState(true);
  const columnChannel = [
    {
      title: translate('id'),
      dataIndex: 'id',
    },
    {
      title: translate('name'),
      dataIndex: 'name',
    },
    {
      title: translate('ip_address'),
      dataIndex: ['sourceInputPortDescriptor', 'ipAddress'],
    },
    {
      title: translate('manage_port_no'),
      dataIndex: ['sourceInputPortDescriptor', 'managePortNo'],
    },
    {
      title: translate('proxy_protocol'),
      dataIndex: ['sourceInputPortDescriptor', 'proxyProtocol'],
    },
    {
      title: translate('src_input_port'),
      dataIndex: ['sourceInputPortDescriptor', 'srcInputPort'],
      render: (text) => {
        return text ? <Tag color="green">Online</Tag> : <Tag color="red">Off</Tag>;
      },
    },
  ];

  const getChannel = () => {
    setLoading(true);
    let url = `nvr/channel/${ip4}`;
    request.get({ entity: url }).then((response) => {
      setChannel(response.result);
      setLoading(false);
    });
  };

  useEffect(() => {
    getChannel();
  }, [ip4]);

  return (
    <Table
      loading={loading}
      size="small"
      bordered={true}
      dataSource={channel}
      columns={columnChannel}
    />
  );
};
export default NvrInfo;
