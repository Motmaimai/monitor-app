import React, { useCallback, useEffect, useState } from 'react';
import useLanguage from '@/locale/useLanguage';
import { DashboardLayout } from '@/layout';
import { Button, Card, Col, Flex, Progress, Row, Table, Tree } from 'antd';
import { DownOutlined, FullscreenOutlined } from '@ant-design/icons';
import Map from '@/components/Map';
import { FullScreen, useFullScreenHandle } from 'react-full-screen';
import { useMonitorContext } from '@/context/monitor';
import { green, red } from '@ant-design/colors';
import MapCanvas from '@/components/MapCanvas';

export default function NetworkModule() {
  const translate = useLanguage();
  const handle = useFullScreenHandle();
  const { state, monitorContextAction } = useMonitorContext();
  const { isFullScreen } = state;

  useEffect(() => {
    if (isFullScreen) {
      handle.enter();
    }
  }, [isFullScreen]);

  const reportChange = useCallback(
    (state, handle) => {
      if (handle === handle) {
        if (!state) {
          monitorContextAction.isFullScreen.stop();
        }
      }
    },
    [handle]
  );

  return (
    <>
      <DashboardLayout>
        <FullScreen handle={handle} onChange={reportChange}>
          <Row span={12}>
            <Col span={8}>
              <Card title={translate('monitor_group')} style={{ margin: '10px' }}>
                <Tree
                  showLine
                  switcherIcon={<DownOutlined />}
                  defaultExpandedKeys={['0-0-0']}
                  treeData={networkTreeData}
                />
              </Card>
              <Card
                title={translate('top_ping_device')}
                style={{ margin: '10px' }}
                bodyStyle={{ padding: '0px' }}
              >
                <Table
                  size="small"
                  bordered={true}
                  dataSource={dataSource}
                  columns={columns}
                  pagination={false}
                />
              </Card>
            </Col>
            <Col span={16}>
              <Card
                title={translate('it_system_diagram')}
                style={{ margin: '10px', padding: '0px' }}
                bodyStyle={{ padding: '0px' }}
              >
                <Flex style={{ display: 'flex' }}>
                  <MapCanvas room={'map_all_fac_canvas'} fullWidth={true} />
                </Flex>
              </Card>
            </Col>
          </Row>
          <Row span={12}>
            <Col span={8}>
              <Card
                title={translate('monitor_group')}
                style={{ margin: '10px' }}
                bodyStyle={{ padding: '0px' }}
              >
                <Table
                  size="small"
                  bordered={true}
                  dataSource={dataSource}
                  columns={columns}
                  pagination={false}
                />
              </Card>
            </Col>
            <Col span={8}>
              <Card
                title={translate('monitor_group')}
                style={{ margin: '10px' }}
                bodyStyle={{ padding: '0px' }}
              >
                <Table
                  size="small"
                  bordered={true}
                  dataSource={dataSource}
                  columns={columns}
                  pagination={false}
                />
              </Card>
            </Col>
            <Col span={8}>
              <Card
                title={translate('monitor_group')}
                style={{ margin: '10px' }}
                bodyStyle={{ padding: '0px' }}
              >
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
        </FullScreen>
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
            title: 'item',
            key: '0-0-0-0',
          },
        ],
      },
      {
        title: 'Host',
        key: '0-0-1',
        children: [
          {
            title: 'item',
            key: '0-0-1-0',
          },
        ],
      },
      {
        title: 'UPS',
        key: '0-0-2',
        children: [
          {
            title: 'item',
            key: '0-0-2-0',
          },
        ],
      },
      {
        title: 'Switch',
        key: '0-0-3',
        children: [
          {
            title: 'item',
            key: '0-0-3-0',
          },
        ],
      },
      {
        title: 'NVR',
        key: '0-0-4',
        children: [
          {
            title: 'item',
            key: '0-0-4-0',
          },
        ],
      },
    ],
  },
];

const dataSource = [
  {
    key: '2',
    name: 'MES APP',
    time: 320,
  },
  {
    key: '3',
    name: 'JENKINS',
    time: 250,
  },
  {
    key: '3',
    name: 'MONGODB 1',
    time: 80,
  },
  {
    key: '3',
    name: 'MONGODB 2',
    time: 70,
  },
  {
    key: '3',
    name: 'MONGODB 3',
    time: 60,
  },
  {
    key: '3',
    name: 'FMB',
    time: 10,
  },
];

const columns = [
  {
    title: 'Name',
    dataIndex: 'name',
    key: 'name',
    width: 150,
  },
  {
    title: 'Time',
    dataIndex: 'time',
    key: 'time',
    render: (text) => {
      return (
        <>
          <div className="time-process">
            <p>{text}ms</p>
            <Progress
              percent={((text / 300) * 100).toFixed(0)}
              size="small"
              showInfo={false}
              strokeColor={{
                '0%': '#52c41a',
                '50%': '#eb9ea2',
                '100%': '#d9363e',
              }}
            />
          </div>
        </>
      );
    },
  },
];
