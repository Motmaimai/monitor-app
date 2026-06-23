import React, { useState, useEffect } from 'react';
import { Alert, Button, Col, DatePicker, List, Row, Space, Table, Tabs, Tag, Typography } from 'antd';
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

  const getLogSearch = () => {
    setLoading(true);
    let url = `nvr/logSearch/${ip4}`;
    request.get({ entity: url }).then((response) => {
      console.log(response);
    });
  };

  useEffect(() => {
    getDeviceInfo();
    getChannel();
    getLog();
    getLogSearch();
  }, [ip4]);

  useEffect(() => {
    console.log('channelDisconnect : ', channelDisconnect);
  }, [channelDisconnect]);

  const items = [
    {
      key: '1',
      label: translate('info'),
      children: <Info deviceInfo={deviceInfo} />,
    },
    {
      key: '2',
      label: translate('channel'),
      children: <Channel channel={channel} />,
    },
    {
      key: '4',
      label: 'Nhật ký hệ thống',
      children: <LogSearchTable ip4={ip4} />,
    },
    {
      key: '3',
      label: translate('log'),
      children: <Log logs={logs} />,
    },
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

const Channel = ({ channel }) => {
  const translate = useLanguage();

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
    <div>
      <Table size="small" dataSource={channel} columns={columns} />
    </div>
  );
};

const Log = ({ logs }) => {
  const translate = useLanguage();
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
      dataIndex: 'time',
      key: 'time',
      width: 180,
      render: (text) => <span style={{ fontFamily: 'monospace' }}>{formatDatetime(text)}</span>,
    },
    {
      title: 'Loại',
      dataIndex: 'type',
      key: 'type',
      render: (type) => {
        // Tô màu dựa trên loại log
        let color = type === 'Báo động' ? 'volcano' : 'blue';
        return <Tag color={color}>{type.toUpperCase()}</Tag>;
      }
    },
    {
      title: 'Nội dung',
      dataIndex: 'subType',
      key: 'subType',
      render: (subType) => {
        // Nhấn mạnh các từ khóa quan trọng
        let color = subType.includes('Bắt đầu') ? 'green' : (subType.includes('Dừng') ? 'red' : 'default');
        return <Tag color={color}>{subType}</Tag>;
      }
    },
    {
      title: 'Kênh',
      dataIndex: 'channel',
      key: 'channel',
      // Thêm logic filter ở đây
      filters: [...new Set(logSearchData.map(log => log.channel).filter(c => c !== ""))].map(c => ({
        text: c,
        value: c,
      })),
      onFilter: (value, record) => record.channel === value,
      render: (channel) => (
        channel ? <Tag color="cyan">{channel}</Tag> : <span style={{ color: '#ccc' }}>-</span>
      )
    }
  ];

  return (
    <div>
      <Space style={{ marginBottom: 16 }}>
        <DatePicker.RangePicker showTime onChange={setSearchDates} />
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

export default NvrInfo;
