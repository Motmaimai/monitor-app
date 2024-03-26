import React, { useEffect, useRef, useState } from 'react';

import { Button, Card, Col, Input, Row, Space, Table, Form } from 'antd';

import useWebSocket, { ReadyState } from 'react-use-websocket';

import { selectCurrentItem } from '@/redux/monitor/selectors';
import { useSelector, useDispatch } from 'react-redux';

import ChartColumn from '@/modules/ChartModule/Column';
import { formatDatetime, formatSizeUnits } from '@/utils/helpers';
import useLanguage from '@/locale/useLanguage';
import { useNavigate } from 'react-router-dom';

import { useMonitorContext } from '@/context/monitor';

import { request } from '@/request';
import typesDef from '@/utils/typesDef';
import serviceMessage from '@/utils/serviceMessage';
import { generate as uniqueId } from 'shortid';

import './style.css';
import {
  AppstoreAddOutlined,
  CheckSquareOutlined,
  LogoutOutlined,
  RedoOutlined,
} from '@ant-design/icons';
import { VncScreen } from 'react-vnc';
import { monitor } from '@/redux/monitor/actions';
import ProgramListModal from './ProgramListModal';

export default function MonitorDeviceItem({ config, selectedItem }) {
  const translate = useLanguage();
  const { entity, ENTITY_NAME } = config;
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [deviceName, setDeviceName] = useState('');
  const [wsUrl, setWsUrl] = useState('');

  const { result: currentResult } = useSelector(selectCurrentItem);

  const resetMonitor = {
    status: '',
    client: {
      company: '',
      email: '',
      phone: '',
      address: '',
    },
    subTotal: 0,
    taxTotal: 0,
    taxRate: 0,
    total: 0,
    credit: 0,
    number: 0,
    year: 0,
  };

  const [itemslist, setItemsList] = useState([]);
  const [currentMonitor, setCurrentMonitor] = useState(selectedItem ?? resetMonitor);

  useEffect(() => {
    if (currentResult) {
      setWsUrl(`ws://${currentResult.ip4}:8000`);
      setDeviceName(`${translate('device')} : ${currentResult._id}`);
    }
  }, [currentMonitor]);

  return (
    <Card
      title={translate('device_monitor_analytic')}
      bordered={false}
      style={{ width: '100%', margin: '10px 0px 10px 0px' }}
    >
      <ServerItem name={deviceName} url={wsUrl} device={currentMonitor} />
    </Card>
  );
}

function Action({ shutDown, restart, program, deviceInfo }) {
  const translate = useLanguage();
  return (
    <div>
      <Button onClick={restart} key={`${uniqueId()}`} icon={<RedoOutlined />}>
        {translate('restart')}
      </Button>
      <Button onClick={shutDown} key={`${uniqueId()}`} icon={<LogoutOutlined />}>
        {translate('shutdown')}
      </Button>
      <Button onClick={program} key={`${uniqueId()}`} icon={<AppstoreAddOutlined />}>
        {translate('program')}
      </Button>
      <Button onClick={deviceInfo} key={`${uniqueId()}`} icon={<CheckSquareOutlined />}>
        {translate('check')}
      </Button>
    </div>
  );
}

function ServerItem({ name = 'Server Name', url = 'ws://127.0.0.1:8000', device = null }) {
  const { state, monitorContextAction } = useMonitorContext();
  const { modalConfirm } = monitorContextAction;
  const { confirmModal } = state;

  const [formPingDevice] = Form.useForm();

  const translate = useLanguage();
  const dispatch = useDispatch();

  const [message, setMessage] = useState('Demo');
  const [sendSocket, setSendSocket] = useState(true);

  const [cpu, setCpu] = useState({});
  const [memory, setMemory] = useState({});
  const [disk, setDisk] = useState([]);
  const [os, setOs] = useState({});
  const [ipAddress, setIpAddress] = useState('...');
  const [program, setProgram] = useState([]);
  const [process, setProcess] = useState([]);

  const [loading, setLoading] = useState(false);
  const [loadingPing, setLoadingPing] = useState(false);

  const [ping, setPing] = useState('');

  const columns = [
    {
      title: translate('app_name'),
      dataIndex: 'appName',
      key: 'appName',
    },
    {
      title: translate('app_path'),
      dataIndex: 'DisplayIcon',
      key: 'DisplayIcon',
    },
    {
      title: translate('app_version'),
      dataIndex: 'appVersion',
      key: 'appVersion',
    },
    {
      title: translate('app_install_date'),
      dataIndex: 'appInstallDate',
      key: 'appInstallDate',
    },
  ];

  const { sendJsonMessage, readyState } = useWebSocket(url, {
    onOpen: () => {
      console.log('WebSocket connection established : ', url);
    },
    share: true,
    filter: () => false,
    retryOnError: true,
    shouldReconnect: () => true,
    onMessage: (message) => {
      let data = JSON.parse(message.data);
      console.log('WebSocket : ', data);
      switch (data.type) {
        case typesDef.DEVICE_INFO:
          setDeviceInfo(data.data);
          setLoading(false);
          break;
        case typesDef.DEVICE_PING:
          setPing(data.data);
          setLoadingPing(false);
          break;
        default:
          setSendSocket(false);
          break;
      }
      setSendSocket(false);
    },
  });

  const setDeviceInfo = (device) => {
    setCpu(device.cpu);
    setMemory(device.memory);
    setDisk(device.disk);
    setOs(device.os);
    setIpAddress(device.ip4);
    setProgram(device.program);
  };

  const pingDevice = (fieldsValue) => {
    setLoadingPing(true);
    serviceMessage.type = typesDef.DEVICE_PING;
    serviceMessage.data = fieldsValue.ip_address;
    setMessage(serviceMessage);
    setSendSocket(true);
  };

  const programList = () => {
    console.log('Check');
    let data = { success: true, result: [] };
    dispatch(monitor.programList({ data }));
  };

  const deviceInfo = () => {
    serviceMessage.type = typesDef.DEVICE_INFO;
    setMessage(serviceMessage);
    setSendSocket(true);
    setLoading(true);
  };

  const shutDownDevice = () => {
    modalConfirm.open(typesDef.DEVICE_SHUT_DOWN);
  };

  const restartDevice = () => {
    modalConfirm.open(typesDef.DEVICE_RESTART);
  };

  const getProcess = () => {
    let entity = 'device-process';
    let options = {
      filter: 'ip4',
      equal: device.ip4,
    };
    request.filter({ entity, options }).then((response) => {
      let data = [];
      response.result.forEach((item) => {
        data.push(
          {
            name: translate('cpu'),
            label: formatDatetime(item.created),
            value: item.cpu,
          },
          {
            name: translate('memory'),
            label: formatDatetime(item.created),
            value: item.memory,
          }
        );
      });
      setProcess(data);
    });
  };

  useEffect(() => {
    if (!confirmModal.isOpen && confirmModal.action != 'ACTION') {
      switch (confirmModal.action) {
        case typesDef.DEVICE_SHUT_DOWN:
          serviceMessage.type = typesDef.DEVICE_SHUT_DOWN;
          setMessage(serviceMessage);
          break;
        case typesDef.DEVICE_RESTART:
          serviceMessage.type = typesDef.DEVICE_RESTART;
          setMessage(serviceMessage);
          break;
      }
    }
  }, [confirmModal.isOpen, confirmModal.action]);

  useEffect(() => {
    if (readyState === ReadyState.OPEN) {
      sendJsonMessage(message);
    }
  }, [message, sendSocket]);

  useEffect(() => {
    getProcess();
  }, [device]);

  return (
    <div>
      <div className="body">
        <Card
          title={`${name} : ${translate('ip_address')} : ${
            loading ? translate('loading') : ipAddress
          }`}
          loading={loading}
          extra={
            <Action
              shutDown={shutDownDevice}
              restart={restartDevice}
              program={programList}
              deviceInfo={deviceInfo}
            />
          }
        >
          <Row>
            <Col span={24}>
              <ChartColumn
                name={translate('char_cpu_ram')}
                isGroup={true}
                xField="label"
                yField="value"
                data={process}
              />
            </Col>
          </Row>
          <Row>
            <Col span={6}>
              <h4>OS</h4>
              <p>Platform : {os?.platform}</p>
              <p>Distro : {os?.distro}</p>
              <p>Release : {os?.release}</p>
              <p>Codename : {os?.codename}</p>
              <p>Kernel : {os?.kernel}</p>
              <p>Arch : {os?.arch}</p>
              <p>Hostname : {os?.hostname}</p>
              <p>Fqdn : {os?.fqdn}</p>
            </Col>
            <Col span={6}>
              <h4>CPU</h4>
              <p>Model : {cpu?.brand}</p>
              <p>Cpu : {cpu?.speed}</p>
            </Col>
            <Col span={6}>
              <h4>RAM</h4>
              <p>Total : {formatSizeUnits(memory?.total)}</p>
              <p>Free : {formatSizeUnits(memory?.free)}</p>
              <p>Used : {formatSizeUnits(memory?.used)}</p>
            </Col>
            <Col span={6}>
              <h4>Disk</h4>
              {(() => {
                if (disk != null && disk != undefined) {
                  let html = [];
                  disk.forEach((item, index) => {
                    html.push(
                      <div key={index}>
                        <p>Device: {item.device}</p>
                        <p>Type: {item.type}</p>
                        <p>Device: {item.device}</p>
                        <p>Size: {formatSizeUnits(item.size)}</p>
                        <hr />
                      </div>
                    );
                  });
                  return html;
                }
                return null;
              })()}
            </Col>
          </Row>
          <Row>
            <Table width="100%" columns={columns} dataSource={program} />
          </Row>
        </Card>
      </div>
      <div>
        <Card title="CMD Device">
          <Row>
            <Col span={12}>
              <Form
                form={formPingDevice}
                layout="vertical"
                onFinish={pingDevice}
                style={{ width: '100%' }}
              >
                <Space.Compact style={{ width: '100%' }}>
                  <Form.Item name="ip_address" style={{ width: '100%' }}>
                    <Input placeholder="Ip Address" />
                  </Form.Item>
                  <Button type="primary" loading={loadingPing} htmlType="submit">
                    Ping
                  </Button>
                </Space.Compact>
              </Form>
              <Card loading={loadingPing} title="Ping Response" bordered={false}>
                <div className="white-space">{ping}</div>
              </Card>
            </Col>
            <Col span={12}></Col>
          </Row>
        </Card>
      </div>
      <div>
        <ProgramListModal config={{ entity: 'pogram' }} />
      </div>
      {/* <div>
        <Card title="CMD Device">
          <Row>
            <Col span={24}>
              <VncScreen
                url={url}
                scaleViewport
                background="#000000"
                style={{
                  width: '75vw',
                  height: '75vh',
                }}
                ref={ref}
              />
            </Col>
          </Row>
        </Card>
      </div> */}
    </div>
  );
}
