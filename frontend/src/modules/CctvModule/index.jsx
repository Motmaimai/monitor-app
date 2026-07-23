import React, { useEffect, useMemo, useState } from 'react';
import { DashboardLayout } from '@/layout';
import { Row, Col, Card, List, Statistic, Badge , Collapse} from 'antd';
import { request } from '@/request';
import { useDispatch, useSelector } from 'react-redux';
import { monitor } from '@/redux/monitor/actions';
import { selectListAllItem } from '@/redux/monitor/selectors';
import { useMonitorContext } from '@/context/monitor';
import NvrInfo from '@/components/NvrInfo';
import { Pie, Line } from '@ant-design/plots';
import { OfflineChannelsCard } from './components/OfflineChannelsCard';
import { OfflineLogList } from './components/OfflineLogList';

export default function CctvModule() {
  const { state } = useMonitorContext();
  const { isAuto } = state;
  const [selectedServer, setSelectedServer] = useState(null);
  const [allChannels, setAllChannels] = useState([]);
  const [offlineChannels, setOfflineChannels] = useState([]);
  const [onlineCount, setOnlineCount] = useState([]);
  const [loading, setLoading] = useState(false);
  const [history, setHistory] = useState([]);
  const [stateOfflineChannels, setStateOfflineChannels] = useState([]);

  const handleSelectServer = (server) => {
    setLoading(true);
    setSelectedServer(server);
    setTimeout(() => setLoading(false), 300);
  };

  const getAllChannel = () => {
    request.get({entity : 'nvr/allChannel'}).then(res => {
      if (res.success) {
        setAllChannels(res.result);
        // Tính toán và cập nhật history
        const offline = res.result.filter(c => c.status === false);
        updateHistory(res.result.length - offline.length, res.result.length);
      }
    });
  }

  const getStateOfflineChannels = () => {
    request.get({ entity: 'nvr/stateAllChannelOff' })
      .then(res => {
        if (res.success) {
          setStateOfflineChannels(res.result);
        }
      });
  };

  const updateHistory = (online, total) => {
    const now = new Date().toLocaleTimeString();
    const percentage = total > 0 ? ((online / total) * 100).toFixed(1) : 0;
    
    setHistory(prev => {
      // Giữ lại 720 mẫu (5s/lần trong 1 tiếng = 3600s/5 = 720 mẫu)
      const newHistory = [...prev, { time: now, percentage: parseFloat(percentage) }];
      if (newHistory.length > 720) return newHistory.slice(1);
      return newHistory;
    });
  };

  useEffect(() => {
    if (isAuto) {
      const intervalId = setInterval(() => {
        getAllChannel();
        getStateOfflineChannels();
      }, 1000 * 5); // in milliseconds
      return () => clearInterval(intervalId);
    }
  }, [isAuto]);

  const groupedNvrData = useMemo(() => {
    if (!allChannels || allChannels.length === 0) return {};
    
    return allChannels.reduce((acc, channel) => {
      const ip = channel.nvrIp;
      if (!acc[ip]) {
        acc[ip] = { nvrName: channel.nvrName, online: 0, offline: 0 };
      }
      if (channel.status === true) {
        acc[ip].online += 1;
      } else {
        acc[ip].offline += 1;
      }
      return acc;
    }, {});
  }, [allChannels]);

  useEffect(() => {
    getStateOfflineChannels();
    getAllChannel();
  }, []);

  useEffect(() => {
    const offline = allChannels.filter(c => c.status === false);
    
    setOfflineChannels(offline);
    
    // Tổng số online = tổng - số lượng offline
    setOnlineCount(allChannels.length - offline.length);
  }, [allChannels]);

  return (
   <DashboardLayout>
    {/* Hàng 1: Tổng quan & Biểu đồ đường */}
    <Row gutter={16} style={{ marginBottom: 16 }}>
      <Col span={8}>
       <OfflineChannelsCard offlineChannels={stateOfflineChannels} />
      </Col>
      <Col span={8}>
        <SummaryCard online={onlineCount} offline={offlineChannels} />
      </Col>
      <Col span={8}>
        <Card title="Biểu đồ tỉ lệ Online/Offline (1 tiếng)" style={{ height: '100%' }}>
          <MonitorChart data={history} />
        </Card>
      </Col>
    </Row>

    {/* Hàng 2: Tình trạng chi tiết từng NVR (Dàn ngang) */}
    <Row gutter={16} style={{ marginBottom: 16 }}>
      <Col span={8}>
        <OfflineLogList />
      </Col>
      <Col span={16}>
        <Card title="Tình trạng chi tiết theo từng NVR">
          <Row gutter={[16, 16]}>
            {Object.entries(groupedNvrData).map(([ip, data]) => (
              <Col xs={24} sm={12} md={6} lg={4} xl={4} key={ip}>
                <NvrPieChart 
                  nvrName={data.nvrName} 
                  online={data.online} 
                  offline={data.offline} 
                />
              </Col>
            ))}
          </Row>
        </Card>
      </Col>
    </Row>

    {/* Hàng 3: Danh sách Server & Camera */}
    <Row gutter={16}>
      <Col span={8}>
        <ListAllServerCCTV onSelectServer={handleSelectServer}/>
      </Col>
      <Col span={16}>
        {selectedServer ? (
          <Card title={`Thông tin: ${selectedServer.title} (${selectedServer.ip4})`} loading={loading}>
            <NvrInfo ip4={selectedServer.ip4} />
          </Card>
        ) : (
          <Card title="Thông tin Camera">Vui lòng chọn một server</Card>
        )}
      </Col>
    </Row>
  </DashboardLayout>
  );
}

export function SummaryCard({ online, offline }) {
  const offlineCount = offline.length;
  
  // Dữ liệu cho biểu đồ
  const data = [
    { type: 'Online', value: online },
    { type: 'Offline', value: offlineCount },
  ];

  const config = {
    data,
    angleField: 'value',
    colorField: 'type',
    radius: 0.8,
    label: { text: 'value', style: { fontWeight: 'bold' } },
    color: ['#3f8600', '#cf1322'], // Màu xanh cho online, đỏ cho offline
    legend: { position: 'bottom' },
    height: 200, // Chiều cao phù hợp cho card
  };

  return (
    <Card title="Tổng quan hệ thống">
      <Row gutter={16} align="middle">
        <Col span={12}>
          {/* Vẫn giữ thống kê số liệu */}
          <Statistic title="Tổng Online" value={online} valueStyle={{ color: '#3f8600' }} />
          <Statistic title="Tổng Offline" value={offlineCount} valueStyle={{ color: '#cf1322' }} style={{ marginTop: 20 }} />
        </Col>
        
        <Col span={12}>
          {/* Hiển thị biểu đồ tại đây */}
          <div style={{ height: '200px' }}>
            <Pie {...config} />
          </div>
        </Col>

      </Row>
      
      {offlineCount > 0 && (
        <Collapse style={{ marginTop: 16 }}>
          {/* Phần nội dung Collapse giữ nguyên như cũ */}
          <Collapse.Panel header={`Chi tiết thiết bị Offline (${offlineCount})`} key="1">
            <List
              size="small"
              dataSource={offline}
              renderItem={item => (
                <List.Item>
                  <Badge status="error" /> 
                  <span style={{ marginLeft: 8, color: '#888' }}>({item.nvrIp})</span>
                  <strong>{item.info.name} - {item.info.ip4}</strong> 
                </List.Item>
              )}
            />
          </Collapse.Panel>
        </Collapse>
      )}
    </Card>
  );
}

export function ListAllServerCCTV({ onSelectServer }) {
  const dispatch = useDispatch();
  const { result, isLoading } = useSelector(selectListAllItem);

  const getCctvList = () => {
    dispatch(monitor.cctvList({ entity: 'nvr' }));
  } 

  useEffect(() => {
    getCctvList();
  }, []);

  // Khi dữ liệu thay đổi, nếu có danh sách thì chọn ngay phần tử đầu tiên
  useEffect(() => {
      if (result && result.length > 0) {
      onSelectServer(result[0]); // Truyền cả object
    }
  }, [result]);

  return (
    <Card title="Danh sách Server" bordered={false} loading={isLoading}>
      <List
        dataSource={result || []}
        renderItem={(item) => (
          <List.Item
            onClick={() => onSelectServer(item)}
            style={{
              cursor: 'pointer',
              padding: '8px 12px',
              borderRadius: '4px',
              // Thêm style hover để người dùng dễ nhận biết
            }}
            onMouseOver={(e) => e.currentTarget.style.backgroundColor = '#f0f0f0'}
            onMouseOut={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
          >
            {item?.ip4} - {item?.title}
          </List.Item>
        )}
      />
    </Card>
  );
}

export function MonitorChart({ data }) {
  const config = {
    data,
    xField: 'time',
    yField: 'percentage',
    smooth: true, // Đường cong mềm mại
    yAxis: { min: 0, max: 100 }, // Luôn hiển thị từ 0 đến 100%
    area: { style: { fill: 'l(270) 0:#ffffff 0.5:#7ec2f3 1:#1890ff' } }, // Hiệu ứng gradient
    animation: { appear: { animation: 'path-in', duration: 1000 } },
  };
  return (
      <div style={{ height: '262px' }}>
        <Line {...config} />
      </div>
    )
}

export function NvrPieChart({ nvrName, online, offline }) {
  const isOffline = offline > 0;
  
  const data = [
    { type: 'Online', value: online },
    { type: 'Offline', value: offline },
  ];

  const config = {
    data,
    angleField: 'value',
    colorField: 'type',
    radius: 0.8,
    label: false, // Tắt label để biểu đồ nhỏ nhìn gọn hơn
    color: ['#3f8600', '#cf1322'],
    legend: false, // Tắt legend
    height: 120, // Giảm chiều cao
  };

  return (
    <Card 
      size="small" 
      title={nvrName} 
      style={{ 
        marginBottom: 16,
        // Nếu offline, thêm viền đỏ và bóng đỏ nhạt
        border: isOffline ? '1px solid #ff4d4f' : '1px solid #f0f0f0',
        boxShadow: isOffline ? '0 0 8px rgba(255, 77, 79, 0.3)' : 'none',
        transition: 'all 0.3s'
      }}
    >
      <Pie {...config} />
      <div style={{ textAlign: 'center', marginTop: 5 }}>
        <Badge status="success" text={`Online: ${online}`} style={{ marginRight: 10 }} />
        <Badge status="error" text={`Offline: ${offline}`} />
      </div>
    </Card>
  );
}