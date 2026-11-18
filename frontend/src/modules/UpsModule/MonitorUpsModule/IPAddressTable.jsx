import { Button, Card, Col, Row, Table } from 'antd';
import React, { useEffect, useRef, useState } from 'react';
import useLanguage from '@/locale/useLanguage';
import { generate as uniqueId } from 'shortid';
import './style.css';
import { request } from '@/request';
import { hexString } from '@/utils/helpers';
import { PageHeader } from '@ant-design/pro-layout';
import { ReloadOutlined } from '@ant-design/icons';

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
      title: translate('ip_net_index'),
      dataIndex: '1',
      key: '1',
    },
    {
      title: translate('mac'),
      dataIndex: '2',
      key: '2',
      render: (text) => {
        return `${hexString(text.data)}`;
      },
    },
    {
      title: translate('ip4'),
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
    <>
      <div>
        <PageHeader
          title={translate('ip_address_table')}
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
      <Table pagination={{ defaultPageSize: 20 }} loading={loading} key={`${uniqueId()}`} dataSource={datasource} columns={columns} />
    </>
  );
}
