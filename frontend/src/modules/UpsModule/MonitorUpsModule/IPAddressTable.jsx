import { Card, Col, Row, Table } from 'antd';
import React, { useEffect, useRef, useState } from 'react';
import useLanguage from '@/locale/useLanguage';
import { generate as uniqueId } from 'shortid';
import './style.css';
import { request } from '@/request';
import { hexString } from '@/utils/helpers';

export default function IPAddressTable({
  entity = 'switch',
  selectedItem,
  oid = '1.3.6.1.2.1.4.22',
}) {
  const translate = useLanguage();
  const [datasource, setDataSource] = useState([]);
  const [loading, setLoading] = useState(true);

  const columns = [
    {
      title: 'Ip Net Index',
      dataIndex: '1',
      key: '1',
    },
    {
      title: 'Io Net Media Phy Address (MAC)',
      dataIndex: '2',
      key: '2',
      render: (text) => {
        return `${hexString(text.data)}`;
      },
    },
    {
      title: 'IP Address',
      dataIndex: '3',
      key: '3',
    },
  ];

  useEffect(() => {
    let url = `${entity}/snmp/table-view/${selectedItem?._id}/${oid}`;
    request.get({ entity: url }).then((response) => {
      setDataSource(response.result);
      setLoading(false);
    });
  }, []);

  return (
    <Card
      title={`IP Address Table`}
      bordered={false}
      style={{ width: '100%', margin: '10px 0px 10px 0px' }}
    >
      <Table
        loading={loading}
        key={`${uniqueId()}`}
        scroll={{ x: 1300 }}
        dataSource={datasource}
        columns={columns}
      />
    </Card>
  );
}
