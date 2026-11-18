import { Button, Card, Col, Row, Table } from 'antd';
import React, { useEffect, useRef, useState } from 'react';
import useLanguage from '@/locale/useLanguage';
import { generate as uniqueId } from 'shortid';
import './style.css';
import { request } from '@/request';
import { arrayToString, hexString } from '@/utils/helpers';
import { PageHeader } from '@ant-design/pro-layout';
import { ReloadOutlined } from '@ant-design/icons';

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
      title: 'ifIndex',
      dataIndex: '1',
      key: '1',
    },
    {
      title: 'ifDescr',
      dataIndex: '2',
      key: '2',
      render: (text) => {
        return `${arrayToString(text.data)}`;
      },
    },
    {
      title: 'ifType',
      dataIndex: '3',
      key: '3',
    },
    {
      title: 'ifMtu',
      dataIndex: '4',
      key: '4',
    },
    {
      title: 'ifSpeed',
      dataIndex: '5',
      key: '5',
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
    {
      title: 'ifLastChange',
      dataIndex: '9',
      key: '9',
    },
    {
      title: 'ifInOctets',
      dataIndex: '10',
      key: '10',
    },
    {
      title: 'ifInUcastPkts',
      dataIndex: '11',
      key: '11',
    },
    {
      title: 'ifInNUcastPkts',
      dataIndex: '12',
      key: '12',
    },
    {
      title: 'ifInDiscards',
      dataIndex: '13',
      key: '13',
    },
    {
      title: 'ifInErrors',
      dataIndex: '14',
      key: '14',
    },
    {
      title: 'ifInUnknownProtos',
      dataIndex: '15',
      key: '15',
    },
    {
      title: 'ifOutOctets',
      dataIndex: '16',
      key: '16',
    },
    {
      title: 'ifOutUcastPkts',
      dataIndex: '17',
      key: '17',
    },
    {
      title: 'ifOutNUcastPkts',
      dataIndex: '18',
      key: '18',
    },
    {
      title: 'ifOutDiscards',
      dataIndex: '19',
      key: '19',
    },
    {
      title: 'ifOutErrors',
      dataIndex: '20',
      key: '20',
    },
    {
      title: 'ifOutQLen',
      dataIndex: '21',
      key: '21',
    },
    {
      title: 'ifSpecific',
      dataIndex: '22',
      key: '22',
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
    <>
      <div>
        <PageHeader
          title={translate('interface_table')}
          ghost={false}
          extra={[
            <Button key={`${uniqueId()}`} icon={<ReloadOutlined />}>
              {translate('refresh')}
            </Button>,
          ]}
          style={{
            padding: '20px 0px',
          }}
        ></PageHeader>
      </div>
      <Table
        pagination={{ defaultPageSize: 20 }}
        loading={loading}
        key={`${uniqueId()}`}
        scroll={{ x: 1300 }}
        dataSource={datasource}
        columns={columns}
      />
    </>
  );
}
