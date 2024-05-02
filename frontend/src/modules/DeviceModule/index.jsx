import React, { useCallback, useEffect, useState } from 'react';
import useLanguage from '@/locale/useLanguage';
import { DashboardLayout } from '@/layout';
import { Card, Col, Divider, Progress, Row, Tag, Tree } from 'antd';
import { FullScreen, useFullScreenHandle } from 'react-full-screen';
import { useMonitorContext } from '@/context/monitor';
import { request } from '@/request';
import { useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { monitor } from '@/redux/monitor/actions';
import './style.css';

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
            <Col span={6} xs={24} sm={12} md={12} lg={6}>
              <DeviceItem type={'server'} title={translate('server_list')} />
            </Col>
            <Col span={6} xs={24} sm={12} md={12} lg={6}>
              <DeviceItem type={'nvr'} title={translate('nvr_list')} />
            </Col>
            <Col span={6} xs={24} sm={12} md={12} lg={6}>
              <DeviceItem type={'hub'} title={translate('hub_list')} />
            </Col>
            <Col span={6} xs={24} sm={12} md={12} lg={6}>
              <DeviceItem type={'ups'} title={translate('ups_list')} />
            </Col>
          </Row>
        </FullScreen>
      </DashboardLayout>
    </>
  );
}

export function ProcessCard({ data }) {
  const translate = useLanguage();
  const [percent, setPercent] = useState(0);
  const [disconnect, setDisconnect] = useState(0);
  const [connected, setConnected] = useState(0);

  useEffect(() => {
    let disconnect = 0;
    let connected = 0;
    if (Array.isArray(data)) {
      data.forEach((element) => {
        if (element.status) {
          connected++;
        } else {
          disconnect++;
        }
      });
      setConnected(connected);
      setDisconnect(disconnect);
      setPercent(((connected / (disconnect + connected)) * 100).toFixed(0));
    }
  }, [data]);

  return (
    <Row span={12}>
      <Divider />
      <Col span={12}>
        <Progress style={{ width: '100%' }} type="circle" percent={percent} />
      </Col>
      <Col span={12}>
        <div className="process-card">
          <p>
            {' '}
            <Tag color="green">{connected}</Tag>
            {translate('device_connected')}
          </p>
          <p>
            <Tag color="red">{disconnect}</Tag>
            {translate('device_disconnect')}
          </p>
        </div>
      </Col>
    </Row>
  );
}

export function DeviceItem({ type, title }) {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const translate = useLanguage();

  const [html, setHtml] = useState();
  const [loading, setLoading] = useState(true);

  const pingAll = (url, callback) => {
    request.get({ entity: url }).then((response) => {
      callback(response.result);
    });
  };

  const handSelectTree = (selectedKeys, { node }) => {
    if (node.ip4 != undefined) {
      dispatch(monitor.findIp({ entity: node.type, ip4: node.ip4 }));
      navigate(`/${type}/monitor/${node.ip4}`);
    }
  };

  const loadData = () => {
    setLoading(true);
    let url = `${type}/pingAll?isReport=true`;
    pingAll(url, (data) => {
      let html = (
        <>
          <Tree
            className="tree-device"
            height={450}
            showLine={true}
            treeData={[
              {
                title: 'Nvr',
                type: 'nvr',
                key: '0',
                children: data,
              },
            ]}
            onSelect={handSelectTree}
            defaultExpandAll={true}
          />
          <ProcessCard data={data} />
        </>
      );
      setHtml(html);
      setLoading(false);
    });
  };

  useEffect(() => {
    loadData();
  }, [type]);

  return (
    <>
      <Card loading={loading} title={title} style={{ margin: '10px' }}>
        {html}
      </Card>
    </>
  );
}
