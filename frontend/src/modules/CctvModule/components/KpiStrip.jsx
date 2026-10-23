import { formatDuration, formatPercent, formatTime, hoursSince } from '@/utils/helpers';
import { Card, Col, Progress, Row } from 'antd';

function Kpi({ label, value, unit, sub, tone }) {
  return (
    <div className={`kpi ${tone || ''}`}>
      <span className="kpi-label">{label}</span>
      <span className="kpi-value">
        {value}
        {unit && <small>{unit}</small>}
      </span>
      {sub && <span className="kpi-sub">{sub}</span>}
    </div>
  );
}

export function KpiStrip({ summary, offlineState, servers, history, logs, lastUpdated, isAuto, error }) {
  const { total, online, offline, uptime, nvrs } = summary;

  const nvrTotal = Math.max(servers?.length || 0, nvrs.length);
  const nvrDown = (servers || []).filter((s) => s?.ping && s.ping.alive === false).length;
  const nvrWithIssue = nvrs.filter((n) => n.offline > 0).length;
  const nvrHealthy = nvrTotal - nvrDown - nvrWithIssue;

  const longOff = offlineState.filter((s) => hoursSince(s.updated) >= 24).length;
  const oldest = offlineState.reduce(
    (min, s) => (!min || new Date(s.updated) < new Date(min) ? s.updated : min),
    null,
  );

  const minUptime = history.length ? Math.min(...history.map((h) => h.percentage)) : null;
  const incidentCameras = new Set(logs.map((l) => `${l.nvrIp}#${l.channelId}`)).size;

  const healthy = offline === 0 && nvrDown === 0;
  const liveClass = error ? 'err' : isAuto ? '' : 'paused';
  const liveText = error ? 'Lỗi kết nối API' : isAuto ? 'Tự động cập nhật 5s' : 'Đã tạm dừng cập nhật';

  return (
    <Row gutter={[16, 16]} style={{ marginBottom: 16 }}>
      <Col xs={24} md={12} xl={6}>
        <Card className={`status-hero ${healthy ? '' : 'bad'}`}>
          <Kpi
            label="Tình trạng hệ thống CCTV"
            value={healthy ? 'Bình thường' : `${offline + nvrDown} sự cố`}
            tone={healthy ? 'ok' : 'bad'}
            sub={
              <>
                <span className={`live-dot ${liveClass}`} />
                {liveText}
                {lastUpdated && ` · ${formatTime(lastUpdated)}`}
              </>
            }
          />
        </Card>
      </Col>

      <Col xs={12} md={6} xl={5}>
        <Card>
          <Kpi label="Camera online" value={online} unit={`/ ${total}`} tone="ok" />
          <Progress
            percent={uptime ?? 0}
            showInfo={false}
            size="small"
            strokeColor="#52c41a"
            trailColor={offline ? '#f5222d' : undefined}
          />
        </Card>
      </Col>

      <Col xs={12} md={6} xl={4}>
        <Card>
          <Kpi
            label="Camera offline"
            value={offline}
            tone={offline ? 'bad' : 'ok'}
            sub={
              offline
                ? oldest
                  ? `Lâu nhất: ${formatDuration(oldest)}${longOff ? ` · ${longOff} kênh > 24h` : ''}`
                  : 'Đang xác định thời điểm'
                : 'Không có camera mất tín hiệu'
            }
          />
        </Card>
      </Col>

      <Col xs={12} md={6} xl={3}>
        <Card>
          <Kpi
            label="Tỉ lệ online"
            value={formatPercent(uptime)}
            unit="%"
            tone={uptime === 100 ? 'ok' : uptime >= 99 ? 'warn' : 'bad'}
            sub={minUptime != null ? `Thấp nhất 1h: ${formatPercent(minUptime)}%` : '—'}
          />
        </Card>
      </Col>

      <Col xs={12} md={6} xl={3}>
        <Card>
          <Kpi
            label="NVR ổn định"
            value={Math.max(0, nvrHealthy)}
            unit={`/ ${nvrTotal}`}
            tone={nvrDown ? 'bad' : nvrWithIssue ? 'warn' : 'ok'}
            sub={
              nvrDown
                ? `${nvrDown} NVR mất kết nối`
                : nvrWithIssue
                  ? `${nvrWithIssue} NVR có kênh lỗi`
                  : 'Tất cả NVR ổn định'
            }
          />
        </Card>
      </Col>

      <Col xs={24} md={12} xl={3}>
        <Card>
          <Kpi
            label="Sự cố 7 ngày"
            value={logs.length}
            unit="lần"
            sub={`${incidentCameras} camera bị ảnh hưởng`}
          />
        </Card>
      </Col>
    </Row>
  );
}
