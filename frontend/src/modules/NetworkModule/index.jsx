import React, { useCallback, useEffect, useState } from 'react';
import useLanguage from '@/locale/useLanguage';
import { DashboardLayout } from '@/layout';
import { Button, Card, Col, Flex, Progress, Row, Table, Tag, Tree } from 'antd';
import { DisconnectOutlined, DownOutlined, FullscreenOutlined } from '@ant-design/icons';
import { FullScreen, useFullScreenHandle } from 'react-full-screen';
import { useMonitorContext } from '@/context/monitor';
import MapCanvas from '@/components/MapCanvas';
import { request } from '@/request';
import { useDispatch } from 'react-redux';
import { monitor } from '@/redux/monitor/actions';
import { useNavigate } from 'react-router-dom';

const initTreeData = [
  {
    title: 'Server',
    type: 'server',
    key: '0',
  },
  {
    title: 'Switch',
    type: 'switch',
    key: '1',
  },
  {
    title: 'Ups',
    key: '2',
    type: 'ups',
  },
  {
    title: 'NVR',
    key: '3',
    type: 'nvr',
  },
];

const updateTreeData = (list, key, children) =>
  list.map((node) => {
    if (node.key === key) {
      return {
        ...node,
        children,
      };
    }
    if (node.children) {
      return {
        ...node,
        children: updateTreeData(node.children, key, children),
      };
    }
    return node;
  });

export default function NetworkModule() {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const translate = useLanguage();
  const handle = useFullScreenHandle();
  const { state, monitorContextAction } = useMonitorContext();
  const { isAuto } = state;
  const { isFullScreen } = state;
  const [serverPingAll, setServerPingAll] = useState([]);
  const [upsPingAll, setUpsPingAll] = useState([]);
  const [switchPingAll, setSwitchPingAll] = useState([]);
  const [nvrPingAll, setNvrPingAll] = useState([]);
  const [treeData, setTreeData] = useState(initTreeData);

  const columns = [
    {
      title: 'Name',
      dataIndex: 'title',
      key: 'title',
      width: 150,
    },
    {
      title: 'Time',
      dataIndex: 'time',
      key: 'time',
      render: (text) => {
        if (text == 'unknown') {
          return (
            <>
              <div className="time-process">
                <Tag color="red">{translate('disconnect')}</Tag>
              </div>
            </>
          );
        } else {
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
        }
      },
    },
  ];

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

  const pingAll = (url, callback) => {
    request.get({ entity: url }).then((response) => {
      callback(response.result);
    });
  };

  const onLoadData = ({ key, children, type }) =>
    new Promise((resolve) => {
      console.log(children, key, type);

      if (children) {
        resolve();
        return;
      }
      setTimeout(() => {
        let url = `${type}/pingAll?isReport=true`;
        pingAll(url, (data) => {
          let subTree = [];
          data.forEach((element, k) => {
            subTree.push({
              title: `${element.title} - ${element.ip4} `,
              key: `${key}-${k}`,
              isLeaf: true,
              type: type,
              ip4: element.ip4,
            });
          });
          setTreeData((origin) => updateTreeData(origin, key, subTree));
        });
        resolve();
      }, 1000);
    });

  const handSelectTree = (selectedKeys, { node }) => {
    if (node.ip4 != undefined) {
      dispatch(monitor.findIp({ entity: node.type, ip4: node.ip4 }));
      navigate(`/${node.type}/monitor/${node.ip4}`);
    }
  };

  const dispatcher = () => {
    pingAll('server/pingAll?isReport=true', setServerPingAll);
    pingAll('nvr/pingAll?isReport=true', setNvrPingAll);
    pingAll('ups/pingAll?isReport=true', setUpsPingAll);
    pingAll('switch/pingAll?isReport=true', setSwitchPingAll);
  };

  useEffect(() => {
    if (isAuto) {
      const intervalId = setInterval(() => {
        dispatcher();
      }, 1000 * 5); // in milliseconds
      return () => clearInterval(intervalId);
    }
  }, [isAuto]);

  useEffect(() => {
    dispatcher();
  }, []);

  return (
    <>
      <DashboardLayout>
        <FullScreen handle={handle} onChange={reportChange}>
          <Row span={12}>
            <Col span={8}>
              <Card title={translate('monitor_group')} style={{ margin: '10px' }}>
                <Tree
                  showLine={true}
                  loadData={onLoadData}
                  treeData={treeData}
                  onSelect={handSelectTree}
                />
              </Card>
              <Card
                title={translate('top_ping_server')}
                style={{ margin: '10px' }}
                bodyStyle={{ padding: '0px' }}
              >
                <Table
                  size="small"
                  bordered={true}
                  dataSource={serverPingAll}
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
                title={translate('top_ping_nvr')}
                style={{ margin: '10px' }}
                bodyStyle={{ padding: '0px' }}
              >
                <Table
                  size="small"
                  bordered={true}
                  dataSource={nvrPingAll}
                  columns={columns}
                  pagination={false}
                />
              </Card>
            </Col>
            <Col span={8}>
              <Card
                title={translate('top_ping_ups')}
                style={{ margin: '10px' }}
                bodyStyle={{ padding: '0px' }}
              >
                <Table
                  size="small"
                  bordered={true}
                  dataSource={upsPingAll}
                  columns={columns}
                  pagination={false}
                />
              </Card>
            </Col>
            <Col span={8}>
              <Card
                title={translate('top_ping_switch')}
                style={{ margin: '10px' }}
                bodyStyle={{ padding: '0px' }}
              >
                <Table
                  size="small"
                  bordered={true}
                  dataSource={switchPingAll}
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
