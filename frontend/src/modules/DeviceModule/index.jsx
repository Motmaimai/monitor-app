import React, { useCallback, useEffect, useState } from 'react';
import useLanguage from '@/locale/useLanguage';
import { DashboardLayout } from '@/layout';
import { Card, Col, Divider, Flex, Progress, Row, Tag, Tree } from 'antd';
import { CloudServerOutlined, DatabaseOutlined } from '@ant-design/icons';
import { FullScreen, useFullScreenHandle } from 'react-full-screen';
import { useMonitorContext } from '@/context/monitor';
import { request } from '@/request';
import { useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { monitor } from '@/redux/monitor/actions';
import './style.css';

const initTreeServer = [
  {
    title: 'Server',
    type: 'server',
    key: '0',
  },
];
const initTreeNvr = [
  {
    title: 'Nvr',
    type: 'nvr',
    key: '0',
  },
];
const initTreeSwitch = [
  {
    title: 'Switch',
    type: 'switch',
    key: '0',
  },
];
const initTreeUps = [
  {
    title: 'Ups',
    type: 'ups',
    key: '0',
  },
];
const initTreeHub = [
  {
    title: 'Hub',
    type: 'hub',
    key: '0',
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
  const [treeServer, setTreeServer] = useState(initTreeServer);
  const [treeNvr, setTreeNvr] = useState(initTreeNvr);
  const [treeSwitch, setTreeSwitch] = useState(initTreeSwitch);
  const [treeUps, setTreeUps] = useState(initTreeUps);
  const [treeHub, setTreeHub] = useState(initTreeHub);
  const { state, monitorContextAction } = useMonitorContext();
  const { isFullScreen } = state;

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
            title: `${element.title} - ${element.ip4} ${
              element.status ? '' : translate('disconnect')
            }`,
            key: `${key}-${k}`,
            isLeaf: true,
            type: type,
            ip4: element.ip4,
            status: element.status,
          });
        });
        switch (type) {
          case 'server':
            setTreeServer((origin) => updateTreeData(origin, key, subTree));
            break;
          case 'nvr':
            setTreeNvr((origin) => updateTreeData(origin, key, subTree));
            break;
          case 'switch':
            setTreeSwitch((origin) => updateTreeData(origin, key, subTree));
            break;
          case 'ups':
            setTreeUps((origin) => updateTreeData(origin, key, subTree));
            break;
          case 'hub':
            setTreeHub((origin) => updateTreeData(origin, key, subTree));
            break;
          default:
            break;
        }
        resolve();
      });
    });

  const handSelectTree = (selectedKeys, { node }) => {
    if (node.ip4 != undefined) {
      dispatch(monitor.findIp({ entity: node.type, ip4: node.ip4 }));
      navigate(`/${node.type}/monitor/${node.ip4}`);
    }
  };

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
                  showLine={true}
                  loadData={onLoadData}
                  treeData={treeServer}
                  onSelect={handSelectTree}
                />
              </Card>
            </Col>
            <Col span={6}>
              <Card title={translate('nvr_list')} style={{ margin: '10px' }}>
                <Tree
                  showLine={true}
                  loadData={onLoadData}
                  treeData={treeNvr}
                  onSelect={handSelectTree}
                />
              </Card>
            </Col>
            <Col span={6}>
              <Card title={translate('switch_list')} style={{ margin: '10px' }}>
                <Tree
                  showLine={true}
                  loadData={onLoadData}
                  treeData={treeSwitch}
                  onSelect={handSelectTree}
                />
              </Card>
            </Col>
            <Col span={6}>
              <Card title={translate('ups_list')} style={{ margin: '10px' }}>
                <Tree
                  showLine={true}
                  loadData={onLoadData}
                  treeData={treeUps}
                  onSelect={handSelectTree}
                />
              </Card>
            </Col>
          </Row>
          <Row span={12}>
            <Col span={6}>
              <ProcessCard data={treeServer[0]} />
            </Col>
            <Col span={6}>
              <ProcessCard data={treeNvr[0]} />
            </Col>
            <Col span={6}>
              <ProcessCard data={treeSwitch[0]} />
            </Col>
            <Col span={6}>
              <ProcessCard data={treeUps[0]} />
            </Col>
          </Row>

          <Row span={12}>
            <Col span={6}>
              <Card title={translate('hub_list')} style={{ margin: '10px' }}>
                <Tree
                  showLine={true}
                  loadData={onLoadData}
                  treeData={treeHub}
                  onSelect={handSelectTree}
                />
              </Card>
            </Col>
          </Row>
          <Row span={12}>
            <Col span={6}>
              <ProcessCard data={treeHub[0]} />
            </Col>
          </Row>
        </FullScreen>
      </DashboardLayout>
    </>
  );
}

export function ProcessCard({ data }) {
  const translate = useLanguage();
  const { children } = data;
  const [percent, setPercent] = useState(0);
  const [disconnect, setDisconnect] = useState(0);
  const [connected, setConnected] = useState(0);

  useEffect(() => {
    let disconnect = 0;
    let connected = 0;
    if (Array.isArray(children)) {
      children.forEach((element) => {
        if (element.status) {
          connected++;
        } else {
          disconnect++;
        }
      });
      setConnected(connected);
      setDisconnect(disconnect);
      setPercent(((connected / (disconnect + connected)) * 100).toFixed(0));
      console.log('percent : ', percent);
      console.log('percent : ', disconnect + connected);
    }
  }, [data]);

  return (
    <Card title="Process" bordered={false} style={{ margin: '10px' }}>
      <Row span={12}>
        <Col span={12}>
          <Progress style={{ width: '100%' }} type="circle" percent={percent} />
        </Col>
        <Col span={12}>
          <div className="process-card">
            <p>
              {' '}
              <Tag color="green">{connected}</Tag>
              {translate('device_disconnect')}
            </p>
            <p>
              <Tag color="red">{disconnect}</Tag>
              {translate('device_connected')}
            </p>
          </div>
        </Col>
      </Row>
    </Card>
  );
}
