import React, { useCallback, useEffect, useState } from 'react';
import useLanguage from '@/locale/useLanguage';
import { DashboardLayout } from '@/layout';
import { Button, Card, Col, Flex, Row, Table, Tree } from 'antd';
import {
  CloudServerOutlined,
  DatabaseOutlined,
  DownOutlined,
  FullscreenOutlined,
} from '@ant-design/icons';
import { FullScreen, useFullScreenHandle } from 'react-full-screen';
import { useMonitorContext } from '@/context/monitor';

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
            <Col span={6}>
              <Card title={translate('server_list')} style={{ margin: '10px' }}>
                <Tree
                  showLine
                  switcherIcon={<CloudServerOutlined />}
                  defaultExpandedKeys={['0-0']}
                  treeData={serverTreeData}
                />
              </Card>
              <Card title={translate('back_up_list')} style={{ margin: '10px' }}>
                <Tree
                  showLine
                  switcherIcon={<DatabaseOutlined />}
                  defaultExpandedKeys={['0-0']}
                  treeData={backupTreeData}
                />
              </Card>
            </Col>
            <Col span={6}>
              <Card title={translate('VMWare_list')} style={{ margin: '10px' }}>
                <Tree
                  showLine
                  switcherIcon={<CloudServerOutlined />}
                  defaultExpandedKeys={['0-0']}
                  treeData={vmWareTreeData}
                />
              </Card>
              <Card title={translate('UPS_list')} style={{ margin: '10px' }}>
                <Tree
                  showLine
                  switcherIcon={<DatabaseOutlined />}
                  defaultExpandedKeys={['0-0']}
                  treeData={upsTreeData}
                />
              </Card>
            </Col>
            <Col span={6}>
              <Card title={translate('switch_list')} style={{ margin: '10px' }}>
                <Tree
                  showLine
                  switcherIcon={<CloudServerOutlined />}
                  defaultExpandedKeys={['0-0']}
                  treeData={switchTreeData}
                />
              </Card>
            </Col>
            <Col span={6}>
              <Card title={translate('other')} style={{ margin: '10px' }}>
                <Tree
                  showLine
                  switcherIcon={<CloudServerOutlined />}
                  defaultExpandedKeys={['0-0']}
                  treeData={otherTreeData}
                />
              </Card>
              <Card title={translate('nvr')} style={{ margin: '10px' }}>
                <Tree
                  showLine
                  switcherIcon={<CloudServerOutlined />}
                  defaultExpandedKeys={['0-0']}
                  treeData={nvrTreeData}
                />
              </Card>
            </Col>
          </Row>
        </FullScreen>
      </DashboardLayout>
    </>
  );
}

const serverTreeData = [
  {
    title: 'Server List',
    key: '0-0',
    children: [
      {
        title: 'MES DB',
        key: '0-1',
        children: [
          {
            title: 'leaf',
            key: '0-1-0',
          },
        ],
      },
      {
        title: 'MES APP',
        key: '0-2',
      },
      {
        title: 'MES TEST',
        key: '0-3',
      },
      {
        title: 'JENKINS',
        key: '0-4',
      },
      {
        title: 'FMB-EMI',
        key: '0-5',
      },
      {
        title: 'MONGODB 1',
        key: '0-6',
      },
      {
        title: 'MONGODB 2',
        key: '0-0-2',
      },
      {
        title: 'MONGODB 3',
        key: '0-7',
      },
      {
        title: 'GMS',
        key: '0-8',
      },
      {
        title: 'DNS',
        key: '0-9',
      },
    ],
  },
];

const backupTreeData = [
  {
    title: 'BackUp List',
    key: '0-0',
    children: [
      {
        title: 'NAKIVO',
        key: '0-1',
        children: [
          {
            title: 'leaf',
            key: '0-1-0',
          },
        ],
      },
      {
        title: 'BIRD 1',
        key: '0-2',
      },
      {
        title: 'BIRD 2',
        key: '0-3',
      },
      {
        title: 'BIRD 153',
        key: '0-4',
      },
    ],
  },
];

const vmWareTreeData = [
  {
    title: 'VMware list',
    key: '0-0',
    children: [
      {
        title: 'Host 1',
        key: '0-1',
        children: [
          {
            title: 'leaf',
            key: '0-1-0',
          },
        ],
      },
      {
        title: 'Host 2',
        key: '0-2',
      },
      {
        title: 'Host 3',
        key: '0-3',
      },
      {
        title: 'Host 4',
        key: '0-4',
      },
      {
        title: 'Storage',
        key: '0-4',
      },
    ],
  },
];

const upsTreeData = [
  {
    title: 'UPS list',
    key: '0-0',
    children: [
      {
        title: 'UPS MES',
        key: '0-1',
        children: [
          {
            title: 'leaf',
            key: '0-1-0',
          },
        ],
      },
      {
        title: 'UPS F2',
        key: '0-2',
      },
      {
        title: 'UPS F3',
        key: '0-3',
      },
      {
        title: 'UPS 1',
        key: '0-4',
      },
      {
        title: 'UPS 2',
        key: '0-4',
      },
      {
        title: 'UPS 3',
        key: '0-4',
      },
      {
        title: 'UPS 4',
        key: '0-4',
      },
      {
        title: 'UPS 5',
        key: '0-4',
      },
      {
        title: 'UPS Net MES',
        key: '0-4',
      },
    ],
  },
];

const switchTreeData = [
  {
    title: 'Switch list',
    key: '0-0',
    children: [
      {
        title: 'VCM',
        key: '0-1',
        children: [
          {
            title: 'leaf',
            key: '0-1-0',
          },
        ],
      },
      {
        title: 'OFFCIE 3',
        key: '0-2',
      },
      {
        title: 'OFFCIE 2',
        key: '0-3',
      },
      {
        title: 'OFFCIE 1',
        key: '0-4',
      },
      {
        title: 'L2 MES',
        key: '0-4',
      },
      {
        title: 'L3 OFFICE',
        key: '0-4',
      },
      {
        title: 'L3 LINE',
        key: '0-4',
      },
      {
        title: 'L2 Server DMZ',
        key: '0-4',
      },
      {
        title: 'L3 MES',
        key: '0-4',
      },
      {
        title: 'Firewall',
        key: '0-4',
      },
      {
        title: 'SMT',
        key: '0-4',
      },
      {
        title: 'PKG',
        key: '0-4',
      },
      {
        title: 'ATC',
        key: '0-4',
      },
      {
        title: 'FNL',
        key: '0-4',
      },
      {
        title: 'SML',
        key: '0-4',
      },
      {
        title: 'Coating',
        key: '0-4',
      },
    ],
  },
];

const otherTreeData = [
  {
    title: 'Other',
    key: '0-0',
    children: [
      {
        title: 'File Server',
        key: '0-1',
        children: [
          {
            title: 'leaf',
            key: '0-1-0',
          },
        ],
      },
      {
        title: 'BIO',
        key: '0-2',
      },
      {
        title: 'ERP DB OLD',
        key: '0-3',
      },
      {
        title: 'ERP APP OLD',
        key: '0-4',
      },
      {
        title: 'MES OLD',
        key: '0-4',
      },
      {
        title: 'EPP',
        key: '0-4',
      },
      {
        title: 'EPS',
        key: '0-4',
      },
    ],
  },
];
const nvrTreeData = [
  {
    title: 'NVR',
    key: '0-0',
    children: [
      {
        title: 'NVR 200',
        key: '0-1',
        children: [
          {
            title: 'leaf',
            key: '0-1-0',
          },
        ],
      },
      {
        title: 'NVR 202',
        key: '0-2',
      },
      {
        title: 'NVR 203',
        key: '0-3',
      },
      {
        title: 'NVR 205',
        key: '0-4',
      },
      {
        title: 'NVR 206',
        key: '0-4',
      },
      {
        title: 'NVR 207',
        key: '0-4',
      },
      {
        title: 'NVR 209',
        key: '0-4',
      },
    ],
  },
];
