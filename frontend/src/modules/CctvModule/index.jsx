import React, { useEffect, useMemo, useState } from 'react';
import { Card, Col, Row, Select, Tag } from 'antd';
import { useDispatch, useSelector } from 'react-redux';
import { DashboardLayout } from '@/layout';
import { monitor } from '@/redux/monitor/actions';
import { selectListAllItem } from '@/redux/monitor/selectors';
import { useMonitorContext } from '@/context/monitor';
import NvrInfo from '@/components/NvrInfo';

import { KpiStrip } from './components/KpiStrip';
import { NvrHealthGrid } from './components/NvrHealthGrid';
import { OfflineChannelsCard } from './components/OfflineChannelsCard';
import { OfflineLogList } from './components/OfflineLogList';
import { UptimeTrend } from './components/UptimeTrend';
import './cctv.css';
import { useCctvData } from '@/hooks/useCctvData';

export default function CctvModule() {
  const { state } = useMonitorContext();
  const { isAuto } = state;
  const dispatch = useDispatch();
  const { result: servers } = useSelector(selectListAllItem);

  const { offlineState, logs, history, summary, lastUpdated, error } = useCctvData(isAuto);
  const [selectedIp, setSelectedIp] = useState(null);

  // Danh sách NVR (kèm ping) – lấy 1 lần qua redux như cũ
  useEffect(() => {
    dispatch(monitor.cctvList({ entity: 'nvr' }));
  }, [dispatch]);

  // Mặc định chọn NVR đang có vấn đề, nếu không thì NVR đầu tiên
  useEffect(() => {
    if (selectedIp || !servers?.length) return;
    const withIssue = servers.find(
      (s) => s.ping?.alive === false || summary.nvrs.some((n) => n.ip === s.ip4 && n.offline > 0),
    );
    setSelectedIp((withIssue || servers[0]).ip4);
  }, [servers, summary.nvrs, selectedIp]);

  const selectedServer = useMemo(
    () => (servers || []).find((s) => s.ip4 === selectedIp) || null,
    [servers, selectedIp],
  );
  const selectedNvrStats = summary.nvrs.find((n) => n.ip === selectedIp);

  const activeChannelKeys = useMemo(
    () => new Set(offlineState.map((s) => `${s.nvrIp}#${s.channelId}`)),
    [offlineState],
  );

  const selectNvr = (ipOrServer) => {
    const ip = typeof ipOrServer === 'string' ? ipOrServer : ipOrServer?.ip4;
    if (!ip) return;
    setSelectedIp(ip);
    document.getElementById('nvr-detail')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <DashboardLayout>
      <div className="cctv-page">
        {/* 1. Tổng quan: nhìn 1 giây là biết ổn hay không */}
        <KpiStrip
          summary={summary}
          offlineState={offlineState}
          servers={servers}
          history={history}
          logs={logs}
          lastUpdated={lastUpdated}
          isAuto={isAuto}
          error={error}
        />

        {/* 2. Việc cần làm ngay + sức khỏe từng NVR */}
        <Row gutter={[16, 16]} style={{ marginBottom: 16 }}>
          <Col xs={24} xl={8}>
            <OfflineChannelsCard
              offlineChannels={offlineState}
              nvrNameByIp={summary.nvrNameByIp}
              onSelectNvr={selectNvr}
            />
          </Col>
          <Col xs={24} xl={16}>
            <NvrHealthGrid
              servers={servers}
              nvrs={summary.nvrs}
              selectedIp={selectedIp}
              onSelect={selectNvr}
            />
          </Col>
        </Row>

        {/* 3. Xu hướng & lịch sử */}
        <Row gutter={[16, 16]} style={{ marginBottom: 16 }}>
          <Col xs={24} xl={12}>
            <UptimeTrend data={history} />
          </Col>
          <Col xs={24} xl={12}>
            <OfflineLogList
              logs={logs}
              nvrNameByIp={summary.nvrNameByIp}
              activeChannelKeys={activeChannelKeys}
            />
          </Col>
        </Row>

        {/* 4. Chi tiết NVR đã chọn */}
        <div id="nvr-detail">
          <Card
            title={
              selectedServer ? (
                <span>
                  Chi tiết: {selectedServer.title}{' '}
                  <span className="kpi-sub">({selectedServer.ip4})</span>{' '}
                  {selectedServer.ping?.alive === false ? (
                    <Tag color="red">Mất kết nối</Tag>
                  ) : selectedNvrStats?.offline ? (
                    <Tag color="red">{selectedNvrStats.offline} kênh offline</Tag>
                  ) : (
                    <Tag color="green">Hoạt động tốt</Tag>
                  )}
                </span>
              ) : (
                'Chi tiết NVR'
              )
            }
            extra={
              <Select
                showSearch
                style={{ width: 260 }}
                placeholder="Chọn NVR"
                value={selectedIp}
                onChange={setSelectedIp}
                optionFilterProp="label"
                options={(servers || []).map((s) => ({ value: s.ip4, label: `${s.title} — ${s.ip4}` }))}
              />
            }
          >
            {selectedServer ? (
              <NvrInfo key={selectedServer.ip4} ip4={selectedServer.ip4} />
            ) : (
              <span className="kpi-sub">Chọn một NVR ở lưới phía trên để xem danh sách kênh</span>
            )}
          </Card>
        </div>
      </div>
    </DashboardLayout>
  );
}
