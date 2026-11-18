import { Card, Col, Row, Table } from 'antd';
import React, { useEffect, useRef, useState } from 'react';
import useLanguage from '@/locale/useLanguage';
import { generate as uniqueId } from 'shortid';
import './style.css';
import { request } from '@/request';
import { arrayToString, hexString, switchSpeed } from '@/utils/helpers';

export default function InterfaceTable({
  entity = 'switch',
  selectedItem,
  oid = '1.3.6.1.2.1.2.2',
}) {
  const translate = useLanguage();
  const [datasource, setDataSource] = useState([]);
  const [loading, setLoading] = useState(true);

  const columns = [
    {
      title: 'ifDescr',
      dataIndex: '2',
      key: '2',
      render: (text) => {
        return `${arrayToString(text.data)}`;
      },
    },
    {
      title: 'ifSpeed',
      dataIndex: '5',
      key: '5',
      render: (text) => {
        return `${switchSpeed(text)}`;
      },
    },
    {
      title: 'ifPhysAddress',
      dataIndex: '6',
      key: '6',
      render: (text) => {
        return `${hexString(text.data)}`;
      },
    },
    {
      title: 'ifAdminStatus',
      dataIndex: '7',
      key: '7',
      render: (text) => {
        return text == 1 ? 'up' : 'down';
      },
    },
    {
      title: 'ifOperStatus',
      dataIndex: '8',
      key: '8',
      render: (text) => {
        return text == 1 ? 'up' : 'down';
      },
    },
  ];

  useEffect(() => {
    let url = `${entity}/snmp/table-view/${selectedItem?._id}/${oid}`;
    request.get({ entity: url }).then((response) => {
      setDataSource(response.result);
      setLoading(false);
    });
  }, [selectedItem]);

  return (
    <Card
      title={`Interface Table`}
      bordered={false}
      style={{ width: '100%', margin: '10px 0px 10px 0px' }}
      key={`${uniqueId()}`}
    >
      <Table pagination={{ defaultPageSize: 20 }} loading={loading} key={`${uniqueId()}`} dataSource={datasource} columns={columns} />
    </Card>
  );
}
