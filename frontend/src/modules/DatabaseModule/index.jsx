import React, { useCallback, useEffect, useMemo, useState } from 'react';
import useLanguage from '@/locale/useLanguage';
import { DashboardLayout } from '@/layout';
import { Button, Col, Row } from 'antd';
import { FullScreen, useFullScreenHandle } from 'react-full-screen';
import { useMonitorContext } from '@/context/monitor';
import { Card, Table, Tag, Typography, Space, Statistic } from 'antd';
import { ArrowUpOutlined, DatabaseOutlined, DesktopOutlined, EyeOutlined, HddOutlined } from '@ant-design/icons';
import { request } from '@/request';

const { Title, Text } = Typography;
import './style.css';
import { formatSizeUnits } from '@/utils/helpers';
import TableInfoModal from '@/components/MonitorModal/TableInfoModal';
import ServerProcessModal from '@/components/MonitorModal/ServerProcessModal';
import { MonthlyGrowthDashboard } from './components/MonthlyGrowthDashboard';

export default function DatabaseModule() {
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
          <Row span={12} gutter={[16, 16]}>
            <Col span={12}>
              <TopGrowingTablesDashboard />
            </Col>
            <Col span={12}>
              <ServerDiskGrowthDashboard />
            </Col>
          </Row>
          <Row>
            <Col span={24}>
              <MonthlyGrowthDashboard />
            </Col>
          </Row>
        </FullScreen>
      </DashboardLayout>
    </>
  );
}

export function TopGrowingTablesDashboard() {
  const translate = useLanguage();
  const [data, setData] = useState([]);
  const [tableSelected, setTableSelected] = useState();
  const { monitorContextAction } = useMonitorContext();
  const { modalTableInfo } = monitorContextAction;

  const totalGrowth = useMemo(() => data.reduce((s, v) => s + (v.growBytes || 0), 0), [data]);

  const totalRows = useMemo(() => data.reduce((s, v) => s + (v.growRows || 0), 0), [data]);

  const columns = [
    {
      title: '#',
      render: (_, __, index) => <b>{index + 1}</b>,
      width: 80,
    },
    {
      title: translate('table_name'),
      dataIndex: 'name',
      sorter: (a, b) => a.name.localeCompare(b.name),
      render: (text) => (
        <Space>
          <DatabaseOutlined />
          <Text strong>{text}</Text>
        </Space>
      ),
    },
    {
      title: translate('growth_size'),
      dataIndex: 'growBytes',
      sorter: (a, b) => a.growBytes - b.growBytes,
      render: (v) => (
        <Tag color="red" icon={<ArrowUpOutlined />}>
          {formatSizeUnits(v * 1024)}
        </Tag>
      ),
    },
    {
      title: translate('row_increase'),
      dataIndex: 'growRows',
      sorter: (a, b) => a.growRows - b.growRows,
      render: (v) => <Text>+{v?.toLocaleString()}</Text>,
    },
    {
      title: translate('action'),
      key: 'action',
      width: 80,
      align: 'center', 
      render: (_, record) => (
        <Button 
          type="text"
          icon={<EyeOutlined style={{ color: '#1890ff', fontSize: '18px' }} />} 
          onClick={() => setTableSelected(record.name)}
          tooltip={translate('view_details')}
        />
      ),
    },
  ];

  const topTableChange = () => {
    request.get({ entity: 'table-history/top-table-change' }).then((response) => {
      if (response.success) {
        setData(response.result);
      }
    });
  };

  useEffect(() => {
    if(tableSelected){
      modalTableInfo.open();
    }
  }, [tableSelected]);

  useEffect(() => {
    topTableChange();
  }, []);
  return (
    <div className="p-6 space-y-6">
      <Title level={3}>{translate('database_growth_monitor')}</Title>

      <Row>
        <Col span={12}>
          <Card bode>
            <Statistic
              title={translate('total_growth_today')}
              value={formatSizeUnits(totalGrowth * 1024)}
              prefix={<ArrowUpOutlined />}
            />
          </Card>
        </Col>
        <Col span={12}>
          <Card>
            <Statistic
              title={translate('rows_added')}
              value={totalRows?.toLocaleString()}
              prefix={<ArrowUpOutlined />}
            />
          </Card>
        </Col>
      </Row>

      <Card title={translate('top_10_growing_tables')}>
        <Table rowKey="name" columns={columns} dataSource={data} pagination={false} size="middle" />
      </Card>

      <TableInfoModal tableName={tableSelected}/>
    </div>
  );
}

export function ServerDiskGrowthDashboard() {
  const translate = useLanguage();
  const [data, setData] = useState([]);
  const [serverSelected, setServerSelected] = useState();
  const { monitorContextAction } = useMonitorContext();
  const { modalServerProcess } = monitorContextAction;

  const topTableChange = () => {
    request.get({ entity: 'server-process/change-disk-today' }).then((response) => {
      if (response.success) {
        setData(response.result);
      }
    });
  };

  useEffect(() => {
    topTableChange();
  }, []);

  const totalGrowth = useMemo(() => data.reduce((s, v) => s + (v.growBytes || 0), 0), [data]);

  const growingServers = useMemo(() => data.filter((v) => v.growBytes > 0).length, [data]);

  const columns = [
    {
      title: '#',
      render: (_, __, index) => <b>{index + 1}</b>,
      width: 70,
    },
    {
      title: translate('server_ip'),
      dataIndex: 'ip',
      sorter: (a, b) => a.ip.localeCompare(b.ip),
      render: (ip) => (
        <Space>
          <DesktopOutlined />
          <Text strong>{ip}</Text>
        </Space>
      ),
    },
    {
      title: translate('disk_growth_24h'),
      dataIndex: 'growBytes',
      sorter: (a, b) => a.growBytes - b.growBytes,
      render: (v) => (
        <Tag color="red" icon={<ArrowUpOutlined />}>
          {formatSizeUnits(v)}
        </Tag>
      ),
    },
    {
      title: translate('action'),
      key: 'action',
      width: 80,
      align: 'center', 
      render: (_, record) => (
        <Button 
          type="text"
          icon={<EyeOutlined style={{ color: '#1890ff', fontSize: '18px' }} />} 
          onClick={() => setServerSelected(record.ip)}
          tooltip={translate('view_details')}
        />
      ),
    },
  ];

  useEffect(() => {
    if(serverSelected){
      modalServerProcess.open();
    }
  }, [serverSelected]);

  return (
    <div className="p-6 space-y-6">
      <Title level={3}>{translate('server_disk_growth_monitor')}</Title>

      <Row>
        <Col xs={24} md={12}>
          <Card>
            <Statistic
              title={translate('total_disk_growth_today')}
              value={formatSizeUnits(totalGrowth)}
              prefix={<HddOutlined />}
            />
          </Card>
        </Col>

        <Col xs={24} md={12}>
          <Card>
            <Statistic
              title={translate('servers_growing')}
              value={growingServers}
              prefix={<ArrowUpOutlined />}
            />
          </Card>
        </Col>
      </Row>

      <Card title={translate('disk_usage_change_yesterday_to_today')}>
        <Table rowKey="uuid" columns={columns} dataSource={data} pagination={false} size="middle" />
      </Card>

      <ServerProcessModal serverIp={serverSelected}/>
    </div>
  );
}
