import React, { useState, useEffect } from 'react';
import { Alert, Button, Card, Col, DatePicker, List, Row, Space, Table, Tabs, Tag, Typography } from 'antd';
import { request } from '@/request';
import useLanguage from '@/locale/useLanguage';
import { formatDatetime } from '@/utils/helpers';

const NvrInfo = ({ ip4 }) => {
  const translate = useLanguage();
  const [deviceInfo, setDeviceInfo] = useState([]);
  const [channel, setChannel] = useState([]);
  const [loading, setLoading] = useState(true);
  const [channelDisconnect, setChannelDisconnect] = useState([]);
  const [logs, setLogs] = useState([]);

  const getDeviceInfo = () => {
    setLoading(true);
    let url = `nvr/deviceInfo/${ip4}`;
    request.get({ entity: url }).then((response) => {
      let object = response.result;
      let result = Object.keys(object).map(function (key) {
        return [translate(key), object[key]];
      });
      setDeviceInfo(result);
      setLoading(false);
    });
  };

  const getChannel = () => {
    setLoading(true);
    let url = `nvr/channel/${ip4}`;
    request.get({ entity: url }).then((response) => {
      setChannel(response.result);
      setChannelDisconnect(response.result.filter((data) => !data.status.online));
      setLoading(false);
    });
  };

  const getLog = () => {
    setLoading(true);
    let url = `alert/findIp/${ip4}?items=1440&page=1`;
    request.get({ entity: url }).then((response) => {
      setLogs(response.result || []);
      setLoading(false);
    });
  };


  useEffect(() => {
    getDeviceInfo();
    getChannel();
    getLog();
  }, [ip4]);

  const items = [
    {
      key: '1',
      label: translate('channel'),
      children: <Channel ip4={ip4} channel={channel} />,
    },
    {
      key: '2',
      label: translate('info'),
      children: <Info deviceInfo={deviceInfo} />,
    },
    // {
    //   key: '4',
    //   label: 'Nhật ký hệ thống',
    //   children: <LogSearchTable ip4={ip4} />,
    // },
    // {
    //   key: '3',
    //   label: translate('log'),
    //   children: <Log logs={logs} />,
    // },
  ];

  return (
    <>
      <Row>
        {channelDisconnect.length > 0 ? (
          <Col span={12}>
            <List
              header={<div>{translate('port_off')}</div>}
              dataSource={channelDisconnect}
              renderItem={(item) => (
                <List.Item>
                  <Typography.Text mark>[{item.status.online ? 'ONLINE' : 'OFF'}]</Typography.Text>
                  <Tag color="red">
                    {item.info.name} - {item.info.sourceInputPortDescriptor.ipAddress}
                  </Tag>
                </List.Item>
              )}
            />
          </Col>
        ) : (
          <></>
        )}

        <Col span={24}>
          <Tabs loading={loading} defaultActiveKey="1" items={items} />
        </Col>
      </Row>
    </>
  );
};

const Info = ({ deviceInfo }) => {
  return (
    <List
      size="small"
      dataSource={deviceInfo}
      renderItem={(item) => (
        <List.Item>
          <Typography.Text mark>[{item[0]}]</Typography.Text>
          <Tag>{item[1]}</Tag>
        </List.Item>
      )}
    />
  );
};

const Channel = ({ ip4, channel }) => {
  const translate = useLanguage();
  const [selectedChannel, setSelectedChannel] = useState(null);
  const columns = [
    {
      title: translate('channel'),
      dataIndex: ['info', 'id'],
      key: 'id',
    },
    {
      title: translate('nvr_name'),
      dataIndex: ['info', 'name'],
      key: 'name',
    },
    {
      title: translate('ip_address'),
      dataIndex: ['info', 'sourceInputPortDescriptor', 'ipAddress'],
      key: 'ip_address',
    },
    {
      title: translate('status'),
      dataIndex: ['status', 'online'],
      key: 'status',
      render: (text) => {
        return <Tag color={text ? 'green' : 'red'}>{text ? 'Online' : 'Off'}</Tag>;
      },
    },
  ];

  return (
    <Row gutter={16}>
      {/* Cột danh sách kênh */}
      <Col span={14}>
        <Table 
          size="small" 
          dataSource={channel} 
          columns={columns} 
          onRow={(record) => ({
            onClick: () => setSelectedChannel(record), // Click để chọn
            style: { cursor: 'pointer', backgroundColor: selectedChannel?.info?.id === record.info.id ? '#e6f7ff' : 'transparent' }
          })}
        />
      </Col>

      {/* Cột Log hiển thị bên cạnh */}
      <Col span={10}>
        <Card title={selectedChannel ? `Log chi tiết: ${selectedChannel.info.name}` : "Chọn kênh để xem log"}>
          {selectedChannel ? (
            <LogPanel ip4={ip4} channelId={selectedChannel.info.id} channelIp={selectedChannel.info?.sourceInputPortDescriptor?.ipAddress} />
          ) : (
            <div style={{ textAlign: 'center', color: '#999', marginTop: 50 }}>
              Chưa có dữ liệu log hiển thị
            </div>
          )}
        </Card>
      </Col>
    </Row>
  );
};

const Log = ({ logs }) => {
  const html = [];
  logs.forEach((log) => {
    let message = `${log.status.toUpperCase()} : ${formatDatetime(log.created)}`;
    let description = `Status : ${log.status}
     ${log.ping.output} 
    `;
    html.push(
      <Alert
        className="break-spaces alert-history"
        message={message}
        description={description}
        type={log.status}
        showIcon
      />
    );
  });
  return <div className="list-alert-history">{html}</div>;
};

const LogSearchTable = ({ ip4 }) => {
  const [logSearchData, setLogSearchData] = useState([]);
  const [searchDates, setSearchDates] = useState([null, null]);
  const [loading, setLoading] = useState(false);

  const handleLogSearch = () => {
    if (!searchDates[0] || !searchDates[1]) return;
    
    setLoading(true);
    const [start, end] = searchDates;
    // Gọi API với format ISO để backend xử lý đúng
    const url = `nvr/logSearch/${ip4}?startTime=${start.toISOString()}&endTime=${end.toISOString()}`;
    
    request.get({ entity: url }).then((response) => {
      setLogSearchData(response.result || []);
      setLoading(false);
    }).catch(() => setLoading(false));
  };

 const columns = [
    {
      title: 'Thời gian',
      dataIndex: 'created', // Trùng với field trong DB
      key: 'created',
      width: 180,
      render: (text) => <span style={{ fontFamily: 'monospace' }}>{formatDatetime(text)}</span>,
    },
    {
      title: 'Trạng thái',
      dataIndex: 'status', // Trùng với field trong DB
      key: 'status',
      render: (status) => {
        // Tô màu dựa trên status (true: Online, false: Offline)
        return <Tag color={status ? 'success' : 'error'}>
          {status ? 'ONLINE' : 'OFFLINE'}
        </Tag>;
      }
    },
    {
      title: 'Tên Kênh',
      dataIndex: 'channelName', // Trùng với field trong DB
      key: 'channelName',
      render: (name) => <strong>{name}</strong>
    },
    {
      title: 'Ip Kênh',
      dataIndex: 'channelIp',
      key: 'channelIp',
      render: (ip4) => <strong>{ip4}</strong>
    },
    {
      title: 'IP NVR',
      dataIndex: 'nvrIp',
      key: 'nvrIp',
    },
    {
      title: 'Kênh ID',
      dataIndex: 'channelId',
      key: 'channelId',
      filters: [...new Set(logSearchData.map(log => log.channelId).filter(c => c !== ""))].map(c => ({
        text: `Channel ${c}`,
        value: c,
      })),
      onFilter: (value, record) => record.channelId === value,
      render: (channelId) => <Tag color="cyan">{channelId}</Tag>
    }
  ];

  return (
    <div>
      <Space style={{ marginBottom: 16 }}>
        <DatePicker.RangePicker onChange={setSearchDates} />
        <Button type="primary" onClick={handleLogSearch} loading={loading}>
          Tìm kiếm
        </Button>
      </Space>
      <Table 
        size="small" 
        dataSource={logSearchData} 
        columns={columns} 
        rowKey={(record, index) => index}
      />
    </div>
  );
};

const LogPanel = ({ ip4, channelId, channelIp }) => {
  const [logs, setLogs] = useState([]);
  
  useEffect(() => {
    // Lưu ý: Nếu muốn mặc định 1 tháng như backend đã xử lý, 
    // bạn không cần truyền thêm startTime/endTime ở đây.
    request.get({ entity: `nvr/logSearch/${ip4}?channelId=${channelId}&channelIp=${channelIp}` }).then(res => {
      setLogs(res.result || []);
    });
  }, [channelId, channelIp]);

  return (
    <List
      size="small"
      dataSource={logs}
      pagination={{
        pageSize: 5, 
        size: 'small',
        showSizeChanger: false, 
      }}
      renderItem={log => (
        <List.Item>
          <List.Item.Meta 
            title={
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span>{formatDatetime(log.created)}</span>
                {/* Hiển thị trạng thái bằng Tag màu */}
                <Tag color={log.status ? 'success' : 'error'}>
                  {log.status ? 'ONLINE' : 'OFFLINE'}
                </Tag>
              </div>
            }
            description={
              <div>
                <div><strong>Kênh:</strong> {log.channelName}</div>
                <div><strong>IP:</strong> {log.channelIp}</div>
                <div style={{ fontSize: '12px', color: '#888' }}>
                  ID: {log.channelId} | NVR: {log.nvrIp}
                </div>
              </div>
            }
          />
        </List.Item>
      )}
    />
  );
};

export default NvrInfo;
