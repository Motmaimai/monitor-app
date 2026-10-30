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
import { healthIssues } from '@/utils/serverHealth';
import useIsMobile from '@/hooks/useIsMobile';

import GridLayout from "react-grid-layout";
import "react-grid-layout/css/styles.css";
import "react-resizable/css/styles.css";

const STORAGE_KEY = "network-layout";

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


  const layout = [
    // LEFT COLUMN (Tree + Ping)
    { i: "tree", x: 0, y: 0, w: 3, h: 3 },
    { i: "ping", x: 0, y: 3, w: 3, h: 3 },

    // RIGHT MAP
    { i: "map", x: 3, y: 0, w: 9, h: 6 },

    // BOTTOM
    { i: "cpu", x: 0, y: 12, w: 3, h: 3 },
    { i: "memory", x: 3, y: 12, w: 3, h: 3 },
    { i: "disk", x: 6, y: 12, w: 6, h: 3 },
  ];

  const [layoutState, setLayoutState] = useState(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? JSON.parse(saved) : layout;
  });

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

  const onLayoutChange = (newLayout) => {
    setLayoutState(newLayout);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(newLayout));
  };

  // processAll không dùng ở component này (các widget CPU/RAM/Disk tự tải) nên không gọi lại mỗi 5 giây.
  const dispatcher = () => {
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

          <GridLayout
            className="layout"
            layout={layoutState}
            cols={12}
            rowHeight={50} // Tăng nhẹ để cân đối với text
            width={1790}   // Đảm bảo có width cụ thể hoặc dùng Responsive wrapper
            margin={[15, 15]} // Quản lý khoảng cách giữa các card ở đây
            isResizable={true}
            isDraggable={true}
            onLayoutChange={onLayoutChange}
          >
            {/* TREE */}
            <div key="tree">
              <Card 
                title={translate('monitor_group')} 
                style={{ 
                  margin: 0, 
                  display: 'flex', 
                  flexDirection: 'column' ,
                  height: '100%'
                }}
                bodyStyle={{ 
                  flex: 1, 
                  overflow: 'auto', // Tạo scroll khi nội dung vượt quá chiều cao Card
                  padding: '12px' 
                }}
              >
                <Tree
                  showLine
                  loadData={onLoadData}
                  treeData={treeData}
                  onSelect={handSelectTree}
                  style={{ height: '100%' }} // Cho phép Tree chiếm hết chiều cao body của Card
                />
              </Card>
            </div>

            {/* PING */}
            <div key="ping">
              <Card
                title={translate('top_ping_server')}
                style={{ 
                  margin: 0, 
                  display: 'flex', 
                  flexDirection: 'column' ,
                  height: '100%'
                }}
                bodyStyle={{ 
                  flex: 1, 
                  overflow: 'auto', // Tạo scroll khi nội dung vượt quá chiều cao Card
                  padding: '12px' 
                }}
              >
                <Table
                  size="small"
                  bordered
                  dataSource={serverPingAll}
                  columns={columnPing}
                  pagination={false}
                  scroll={{ y: 300 }}
                />
              </Card>
            </div>

            {/* MAP */}
            <div key="map">
              <Card
                title={translate('it_system_diagram')}
                style={{ 
                  margin: 0, 
                  display: 'flex', 
                  flexDirection: 'column' ,
                  height: '100%'
                }}
                bodyStyle={{ 
                  flex: 1, 
                  overflow: 'auto', // Tạo scroll khi nội dung vượt quá chiều cao Card
                  padding: '12px' 
                }}
              >
                <Flex style={{ display: "flex" }}>
                  <MapCanvas room={'map_all_fac_canvas'} fullWidth={true} fullHeight={true} />
                </Flex>
              </Card>
            </div>

            {/* CPU */}
            <div key="cpu">
              <TopServerCpu />
            </div>

            {/* MEMORY */}
            <div key="memory">
              <TopServerMemory />
            </div>

            {/* DISK */}
            <div key="disk">
              <TopServerDisk />
            </div>
          </GridLayout>

        </FullScreen>
      </DashboardLayout>
    </>
  );
}

// Tên server + nhãn cảnh báo (mất dữ liệu, service dừng, đĩa đầy, độ trễ đĩa...).
function ServerNameWithHealth({ title, process }) {
  const issues = healthIssues(process);
  return (
    <div>
      <div>{title}</div>
      {issues.slice(0, 2).map((i) => (
        <Tag key={i.key} color={i.level === 'error' ? 'red' : 'orange'} style={{ marginTop: 2, fontSize: 11 }}>
          {i.label}
        </Tag>
      ))}
      {issues.length > 2 && (
        <Tag style={{ marginTop: 2, fontSize: 11 }} title={issues.slice(2).map((i) => i.label).join(', ')}>
          +{issues.length - 2}
        </Tag>
      )}
    </div>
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
      render: (title, record) => <ServerNameWithHealth title={title} process={record.process} />,
    },
    {
      title: 'CPU',
      dataIndex: ['process', 'cpu', 'currentLoad'],
      key: 'cpu',
      render: (text, record) => {
        const peak = record.process?.cpu?.peakLoad;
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
              <div className="cpu-used" >
                <div className="item" title={peak != null ? `Đỉnh trong giờ: ${peak.toFixed(0)}%` : undefined}>
                  {text.toFixed(0)}%{peak != null && <span style={{ opacity: 0.6 }}> / {peak.toFixed(0)}%</span>}
                </div>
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
      style={{ 
        margin: 0, 
        display: 'flex', 
        flexDirection: 'column' ,
        height: '100%'
      }}
      bodyStyle={{ 
        flex: 1, 
        overflow: 'auto', // Tạo scroll khi nội dung vượt quá chiều cao Card
        padding: '12px' 
      }}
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
      style={{ 
        margin: 0, 
        display: 'flex', 
        flexDirection: 'column' ,
        height: '100%'
      }}
      bodyStyle={{ 
        flex: 1, 
        overflow: 'auto', // Tạo scroll khi nội dung vượt quá chiều cao Card
        padding: '12px' 
      }}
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
      style={{ 
        margin: 0, 
        display: 'flex', 
        flexDirection: 'column' ,
        height: '100%'
      }}
      bodyStyle={{ 
        flex: 1, 
        overflow: 'auto', // Tạo scroll khi nội dung vượt quá chiều cao Card
        padding: '12px' 
      }}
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
