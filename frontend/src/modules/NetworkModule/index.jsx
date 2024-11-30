import React, { useCallback, useEffect, useState } from 'react';
import useLanguage from '@/locale/useLanguage';
import { DashboardLayout } from '@/layout';
import { Card, Col, Flex, Progress, Row, Table, Tag, Tree } from 'antd';
import { FullScreen, useFullScreenHandle } from 'react-full-screen';
import { useMonitorContext } from '@/context/monitor';
import MapCanvas from '@/components/MapCanvas';
import { request } from '@/request';
import { useDispatch } from 'react-redux';
import { monitor } from '@/redux/monitor/actions';
import { useNavigate } from 'react-router-dom';
import { formatSizeUnits, stringSplitText } from '@/utils/helpers';
import { generate as uniqueId } from 'shortid';
import diskType from '@/utils/diskType';
import useIsMobile from '@/hooks/useIsMobile';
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
  {
    title: 'HUB',
    key: '4',
    type: 'hub',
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
  const isMobile = useIsMobile(992);
  const [serverPingAll, setServerPingAll] = useState([]);
  const [treeData, setTreeData] = useState(initTreeData);

  const [serverProcessAll, setServerProcessAll] = useState([]);

  const columnPing = [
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
              <div className="time-ping">
                <Tag color="red">{translate('disconnect')}</Tag>
              </div>
            </>
          );
        } else {
          return (
            <>
              <div className="time-ping">
                <div className="item">{text}ms</div>
                <div className="item">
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

  const processAll = (url) => {
    request.get({ entity: url }).then((response) => {
      setServerProcessAll(response.result);
    });
  };

  const onLoadData = ({ key, children, type }) =>
    new Promise((resolve) => {
      if (children) {
        resolve();
        return;
      }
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
        resolve();
      });
    });

  const handSelectTree = (selectedKeys, { node }) => {
    if (node.ip4 != undefined) {
      dispatch(monitor.findIp({ entity: node.type, ip4: node.ip4 }));
      navigate(`/${node.type}/monitor/${node.ip4}`);
    }
  };

  const dispatcher = () => {
    processAll('server/processAll');
    pingAll('server/pingAll?isReport=true', setServerPingAll);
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
          <Row span={12} style={{ flexDirection: isMobile ? 'column-reverse' : 'row' }}>
            <Col span={6} xs={24} sm={24} md={24} lg={6}>
              <Card title={translate('monitor_group')} style={{ margin: '10px' }}>
                <Tree
                  height={250}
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
                  columns={columnPing}
                  pagination={false}
                  scroll={{ y: 300 }}
                />
              </Card>
            </Col>
            <Col span={18} xs={24} sm={24} md={24} lg={18}>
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
            <Col span={6} xs={24} sm={24} md={24} lg={6}>
              <TopServerCpu />
            </Col>

            <Col span={6} xs={24} sm={24} md={24} lg={6}>
              <TopServerMemory />
            </Col>
            <Col span={12} xs={24} sm={24} md={24} lg={12}>
              <TopServerDisk />
            </Col>
          </Row>
        </FullScreen>
      </DashboardLayout>
    </>
  );
}

export function TopServerCpu() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [dataSource, setDataSource] = useState([]);
  const translate = useLanguage();

  const columnCpuUsed = [
    {
      title: 'Name',
      dataIndex: 'title',
      key: 'title',
      width: 150,
    },
    {
      title: 'CPU',
      dataIndex: ['process', 'cpu', 'currentLoad'],
      key: 'cpu',
      render: (text) => {
        if (text == 'unknown') {
          return (
            <>
              <div className="cpu-used">
                <Tag color="red">{translate('not value')}</Tag>
              </div>
            </>
          );
        } else {
          return (
            <>
              <div className="cpu-used">
                <div className="item">{text.toFixed(0)}%</div>
                <div className="item">
                  <Progress
                    percent={text.toFixed(0)}
                    size="small"
                    showInfo={false}
                    strokeColor={{
                      '0%': '#52c41a',
                      '50%': '#eb9ea2',
                      '100%': '#d9363e',
                    }}
                  />
                </div>
              </div>
            </>
          );
        }
      },
    },
  ];

  const loadData = (url) => {
    request.get({ entity: url }).then((response) => {
      setDataSource(
        response.result.sort((a, b) =>
          a.process.cpu.currentLoad < b.process.cpu.currentLoad ? 1 : -1
        )
      );
    });
  };

  const dispatcher = () => {
    loadData('server/processAll');
  };

  useEffect(() => {
    dispatcher();
  }, []);

  return (
    <Card
      title={translate('top_server_by_cpu_used')}
      style={{ margin: '10px' }}
      bodyStyle={{ padding: '0px' }}
    >
      <Table
        scroll={{ y: 300 }}
        size="small"
        bordered={true}
        dataSource={dataSource}
        columns={columnCpuUsed}
        pagination={false}
      />
    </Card>
  );
}

export function TopServerMemory() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [dataSource, setDataSource] = useState([]);

  const translate = useLanguage();

  const columnMemoryUsed = [
    {
      title: 'Name',
      dataIndex: 'title',
      key: 'title',
      width: 150,
    },
    {
      title: 'Memory',
      dataIndex: ['process', 'memory'],
      key: 'memory',
      render: (data) => {
        if (data == 'unknown') {
          return (
            <>
              <div className="ram-used">
                <Tag color="red">{translate('not value')}</Tag>
              </div>
            </>
          );
        } else {
          return (
            <>
              <div className="ram-used">
                <div className="item">{formatSizeUnits(data.usage)}</div>
                <div className="item">
                  <Progress
                    percent={((data.usage / data.total) * 100).toFixed(0)}
                    size="small"
                    showInfo={false}
                    strokeColor={{
                      '0%': '#52c41a',
                      '50%': '#eb9ea2',
                      '100%': '#d9363e',
                    }}
                  />
                </div>
              </div>
            </>
          );
        }
      },
    },
  ];

  const loadData = (url) => {
    request.get({ entity: url }).then((response) => {
      setDataSource(
        response.result.sort((a, b) => (a.process.memory.usage < b.process.memory.usage ? 1 : -1))
      );
    });
  };

  const dispatcher = () => {
    loadData('server/processAll');
  };

  useEffect(() => {
    dispatcher();
  }, []);

  return (
    <Card
      title={translate('top_server_by_ram_used')}
      style={{ margin: '10px' }}
      bodyStyle={{ padding: '0px' }}
    >
      <Table
        scroll={{ y: 300 }}
        size="small"
        bordered={true}
        dataSource={dataSource}
        columns={columnMemoryUsed}
        pagination={false}
      />
    </Card>
  );
}

export function TopServerDisk() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [dataSource, setDataSource] = useState([]);
  const translate = useLanguage();

  const columnDiskUsed = [
    {
      title: 'Name',
      dataIndex: 'title',
      key: 'title',
      width: 150,
    },
    {
      title: 'Disk',
      dataIndex: ['process', 'disk'],
      key: 'disk',
      render: (data) => {
        return (
          <div className="disk-group">
            {data.map((item, i) => {
              // Return the element. Also pass key
              if (item._filesystem == diskType.LOCAL_FIXED_DISK) {
                return (
                  <div key={`${uniqueId()}-${i}`} className="disk-used">
                    <div className="info-disk">
                      <p>
                        {translate('disk')} : {item._mounted} (
                        {((item._used / item._blocks) * 100).toFixed(1)} %)
                      </p>
                      <p>
                        {formatSizeUnits(item._used)} / {formatSizeUnits(item._blocks)}
                      </p>
                    </div>

                    <Progress
                      percent={stringSplitText(item._capacity, '%')}
                      size="small"
                      showInfo={false}
                      strokeColor={{
                        '0%': '#52c41a',
                        '50%': '#eb9ea2',
                        '100%': '#d9363e',
                      }}
                    />
                  </div>
                );
              }
            })}
          </div>
        );
      },
    },
  ];

  const loadData = (url) => {
    request.get({ entity: url }).then((response) => {
      setDataSource(response.result.sort((a, b) => (a.location > b.location ? 1 : -1)));
    });
  };

  const dispatcher = () => {
    loadData('server/processAll');
  };

  useEffect(() => {
    dispatcher();
  }, []);

  return (
    <Card
      title={translate('server_by_disk_used')}
      style={{ margin: '10px' }}
      bodyStyle={{ padding: '0px' }}
    >
      <Table
        scroll={{ y: 300 }}
        size="small"
        bordered={true}
        dataSource={dataSource}
        columns={columnDiskUsed}
        pagination={false}
      />
    </Card>
  );
}
