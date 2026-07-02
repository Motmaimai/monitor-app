import { Card, List } from "antd";

export function OfflineChannelsCard({ offlineChannels }) {
  return (
    <Card 
      title={<span style={{ color: '#cf1322', height: '100%' }}>⚠️ Danh sách kênh đang Offline ({offlineChannels.length})</span>} 
    >
      <List
        size="small"
        dataSource={offlineChannels}
        renderItem={item => (
          <List.Item>
            <div style={{ display: 'flex', justifyContent: 'space-between', width: '100%' }}>
              <span>
                <strong>{item.channelName}</strong> ({item.channelIp}) - 
                NVR: {item.nvrIp}
              </span>
              <span style={{ color: '#888' }}>
                Offline từ: {new Date(item.updated).toLocaleString()}
              </span>
            </div>
          </List.Item>
        )}
      />
    </Card>
  );
}