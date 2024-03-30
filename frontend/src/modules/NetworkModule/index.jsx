import React, { useEffect, useState } from 'react';
import useLanguage from '@/locale/useLanguage';
import { DashboardLayout } from '@/layout';
import { Card, Col, Progress, Row, Table, Tree } from 'antd';
import { DownOutlined } from '@ant-design/icons';
import Map from '@/components/Map';

export default function NetworkModule() {
  const translate = useLanguage();

  return (
    <>
      <DashboardLayout>
        <Row span={12}>
          <Col span={6}>
            <Card title={translate('monitor_group')} style={{ margin: '10px' }}>
              <Tree
                showLine
                switcherIcon={<DownOutlined />}
                defaultExpandedKeys={['0-0-0']}
                treeData={networkTreeData}
              />
            </Card>
            <Card title={translate('top_ping_device')} style={{ margin: '10px' }}>
              <Table
                size="small"
                bordered={true}
                dataSource={dataSource}
                columns={columns}
                pagination={false}
              />
            </Card>
          </Col>
          <Col span={18}>
            <Card title={translate('it_system_diagram')} style={{ margin: '10px' }}>
              <Map room={'map_all_fac'} />
            </Card>
          </Col>
        </Row>
        <Row span={12}>
          <Col span={6}>
            <Card title={translate('monitor_group')} style={{ margin: '10px' }}>
              <Table
                size="small"
                bordered={true}
                dataSource={dataSource}
                columns={columns}
                pagination={false}
              />
            </Card>
          </Col>
          <Col span={6}>
            <Card title={translate('monitor_group')} style={{ margin: '10px' }}>
              <Table
                size="small"
                bordered={true}
                dataSource={dataSource}
                columns={columns}
                pagination={false}
              />
            </Card>
          </Col>
          <Col span={6}>
            <Card title={translate('monitor_group')} style={{ margin: '10px' }}>
              <Table
                size="small"
                bordered={true}
                dataSource={dataSource}
                columns={columns}
                pagination={false}
              />
            </Card>
          </Col>
          <Col span={6}>
            <Card title={translate('monitor_group')} style={{ margin: '10px' }}>
              <Table
                size="small"
                bordered={true}
                dataSource={dataSource}
                columns={columns}
                pagination={false}
              />
            </Card>
          </Col>
        </Row>
      </DashboardLayout>
    </>
  );
}

const networkTreeData = [
  {
    title: 'Monitor',
    key: '0-0',
    children: [
      {
        title: 'Server',
        key: '0-0-0',
        children: [
          {
            title: 'leaf',
            key: '0-0-0-0',
          },
        ],
      },
      {
        title: 'Host',
        key: '0-0-1',
        children: [
          {
            title: 'leaf',
            key: '0-0-1-0',
          },
        ],
      },
      {
        title: 'UPS',
        key: '0-0-2',
        children: [
          {
            title: 'leaf',
            key: '0-0-2-0',
          },
        ],
      },
      {
        title: 'Switch',
        key: '0-0-2',
        children: [
          {
            title: 'leaf',
            key: '0-0-2-0',
          },
        ],
      },
      {
        title: 'NVR',
        key: '0-0-2',
        children: [
          {
            title: 'leaf',
            key: '0-0-2-0',
          },
        ],
      },
    ],
  },
];

const dataSource = [
  {
    key: '1',
    name: 'UPS F3',
    time: '100ms',
  },
  {
    key: '2',
    name: 'MES APP',
    time: '80ms',
  },
  {
    key: '3',
    name: 'JENKINS',
    time: '80ms',
  },
  {
    key: '3',
    name: 'UPS F2',
    time: '80ms',
  },
];

const columns = [
  {
    title: 'Name',
    dataIndex: 'name',
    key: 'name',
  },
  {
    title: 'Time',
    dataIndex: 'time',
    key: 'time',
    render: (text) => {
      return (
        <>
          <div className="time-process">
            <p>{text}</p>
            <Progress percent={30} size="small" />
          </div>
        </>
      );
    },
  },
];
