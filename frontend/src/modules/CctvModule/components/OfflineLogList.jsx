import { useMonitorContext } from "@/context/monitor";
import { request } from "@/request";
import { Badge, Card, List } from "antd";
import { useEffect, useState } from "react";

export function OfflineLogList() {
    const { state } = useMonitorContext();
    const { isAuto } = state;
    const [logs, setLogs] = useState([]);


    const getLogOffRecentWeek = () => { 
        request.get({ entity: 'nvr/logOffRecentWeek' }).then(res => {
        if (res.success) setLogs(res.result);
        });
    }

    useEffect(() => {
       getLogOffRecentWeek();
    }, []);
    
    useEffect(() => {
        if (isAuto) {
          const intervalId = setInterval(() => {
            getLogOffRecentWeek();
          }, 1000 * 5); // in milliseconds
          return () => clearInterval(intervalId);
        }
      }, [isAuto]);

    return (
        <Card title="Lịch sử Camera Offline (7 ngày qua)">
            <List
                size="small"
                dataSource={logs}
                pagination={{
                    pageSize: 10, 
                    size: 'small',
                }}
                renderItem={item => (
                    <List.Item>
                        <List.Item.Meta
                            title={
                                <div>
                                    <span style={{marginRight: '10px'}}>{item.channelName}</span>
                                    <span style={{ fontSize: '13px', color: '#888' }}>(NVR: {item.nvrIp})</span>
                                </div>
                            }
                            description={`IP: ${item.channelIp} - Lúc: ${new Date(item.created).toLocaleString()}`}
                        />
                        <Badge status="error" text="Offline" />
                    </List.Item>
                )}
            />
        </Card>
    );
}