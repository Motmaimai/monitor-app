import { useEffect, useMemo, useState } from 'react';
import { Col, Row } from 'antd';
import { useDispatch, useSelector } from 'react-redux';
import { DashboardLayout } from '@/layout';
import { monitor } from '@/redux/monitor/actions';
import { selectListAllItem } from '@/redux/monitor/selectors';
import { useMonitorContext } from '@/context/monitor';
import { NvrDetailModal } from './components/NvrDetailModal';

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
  const [selectedNvr, setSelectedNvr] = useState(null);
  const selectedIp = selectedNvr?.ip4;

  // Danh sách NVR (kèm ping) – lấy 1 lần qua redux như cũ
  useEffect(() => {
    dispatch(monitor.cctvList({ entity: 'nvr' }));
  }, [dispatch]);

  const activeChannelKeys = useMemo(
    () => new Set(offlineState.map((s) => `${s.nvrIp}#${s.channelId}`)),
    [offlineState],
  );

  const selectNvr = (ipOrServer) => {
    const ip = typeof ipOrServer === 'string' ? ipOrServer : ipOrServer?.ip4;
    if (!ip) return;
    setSelectedNvr((servers || []).find((server) => server.ip4 === ip) ||
      (typeof ipOrServer === 'object' ? ipOrServer : { ip4: ip, title: summary.nvrNameByIp[ip] || ip }));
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

        {selectedNvr && (
          <NvrDetailModal
            key={selectedIp}
            server={selectedNvr}
            onClose={() => setSelectedNvr(null)}
          />
        )}
      </div>
    </DashboardLayout>
  );
}
