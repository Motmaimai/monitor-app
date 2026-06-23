import React, { useEffect, useState } from 'react';
import { DashboardLayout } from '@/layout';
import { Row, Col, Card, List, Statistic, Badge , Collapse} from 'antd';
import { request } from '@/request';
import { useDispatch, useSelector } from 'react-redux';
import { monitor } from '@/redux/monitor/actions';
import { selectListAllItem } from '@/redux/monitor/selectors';
import NvrInfo from '@/components/NvrInfo';

export default function CctvModule() {

  const [selectedServer, setSelectedServer] = useState(null);
  const [allChannels, setAllChannels] = useState([]);
  const [offlineChannels, setOfflineChannels] = useState([]);
  const [onlineCount, setOnlineCount] = useState([]);
  const [loading, setLoading] = useState(false);

  const handleSelectServer = (server) => {
    setLoading(true);
    setSelectedServer(server);
    setTimeout(() => setLoading(false), 300);
  };

  const getAllChannel = () => {
    request.get({entity : 'nvr/allChannel'}).then(res => {
      if (res.success) setAllChannels(res.result);
    });
  }

  useEffect(() => {
    // Gọi API lấy danh sách tất cả channel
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
      <Row gutter={16} style={{ marginBottom: 16 }}>
        <Col span={24}>
          <SummaryCard online={onlineCount} offline={offlineChannels} />
        </Col>
      </Row>

      <Row gutter={16}>
        {/* Cột bên trái: Danh sách Server */}
        <Col span={6}>
          <ListAllServerCCTV onSelectServer={handleSelectServer}/>
        </Col>

        {/* Cột bên phải: Danh sách Camera */}
        <Col span={18}>
          {selectedServer ? (
            <Card 
              title={`Thông tin: ${selectedServer.title} (${selectedServer.ip4})`} 
              loading={loading}
            >
              {/* Truyền ip4 từ đối tượng vào NvrInfo */}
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
  return (
    <Card title="Tổng quan hệ thống">
      <Row gutter={16}>
        <Col span={12}>
          <Statistic title="Tổng Online" value={online} valueStyle={{ color: '#3f8600' }} />
        </Col>
        <Col span={12}>
          <Statistic title="Tổng Offline" value={offline.length} valueStyle={{ color: '#cf1322' }} />
        </Col>
      </Row>
      
      {offline.length > 0 && (
        <Collapse style={{ marginTop: 16 }}>
          <Collapse.Panel header={`Chi tiết thiết bị Offline (${offline.length})`} key="1">
            <List
              size="small"
              dataSource={offline}
              renderItem={item => (
                <List.Item>
                  <Badge status="error" /> 
                  <strong>{item.info.name}</strong> 
                  <span style={{ marginLeft: 8, color: '#888' }}>({item.nvrIp})</span>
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

  useEffect(() => {
    dispatch(monitor.cctvList({ entity: 'nvr' }));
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