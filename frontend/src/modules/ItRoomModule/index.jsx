import { useCallback, useEffect, useState } from 'react';
import { Button, Space, Tooltip, Typography, theme } from 'antd';
import { DesktopOutlined, FullscreenOutlined, ReloadOutlined } from '@ant-design/icons';
import { FullScreen, useFullScreenHandle } from 'react-full-screen';
import useLanguage from '@/locale/useLanguage';
import { useMonitorContext } from '@/context/monitor';
import { formatDatetime } from '@/utils/helpers';
import {
  DeviceQuickModal,
  ErrorState,
  LoadingState,
  PageHeader,
  PlanCard,
  PlanStatusPanel,
  STATUS,
  StatusShape,
  usePlanData,
} from '@/components/infra';
import { IT_ROOM_MAP_KEY, TEMPERATURE_SENSORS } from './config';
import useTemperatures from './useTemperatures';
import TemperatureBadge from './TemperatureBadge';
import './it-room.css';

const { Text } = Typography;

/** Phòng IT: bản vẽ phòng máy, trạng thái thiết bị, nhiệt độ - phù hợp treo màn hình. */
export default function ItRoomModule() {
  const translate = useLanguage();
  const { token } = theme.useToken();
  const { state, monitorContextAction } = useMonitorContext();
  const fullscreen = useFullScreenHandle();
  const plan = usePlanData(IT_ROOM_MAP_KEY);
  const temps = useTemperatures(state.isAuto);
  const [selected, setSelected] = useState(null);

  useEffect(() => {
    if (state.isFullScreen) fullscreen.enter();
  }, [state.isFullScreen]);

  const open = useCallback((p) => setSelected(p), []);

  if (plan.error && !plan.map) return <ErrorState message={plan.error} onRetry={plan.retry} />;
  if (!plan.map) return <LoadingState rows={10} />;

  const c = plan.counts;
  const planWidth = Number(plan.map.width) || 1600;

  return (
    <FullScreen handle={fullscreen} onChange={(on) => !on && monitorContextAction.isFullScreen.stop()} className="itr-fullscreen">
      <div className="itr">
        <PageHeader
          icon={<DesktopOutlined />}
          title={translate('nav_it_room')}
          subtitle={
            <Text type="secondary" style={{ fontSize: 12 }}>
              {plan.map.title}
              {plan.pingAt ? ` · ${translate('updated_at')} ${formatDatetime(plan.pingAt)}` : ''}
            </Text>
          }
          extra={
            <>
              <Space size={14} className="itr-pills">
                {['online', 'warning', 'offline', 'unknown'].filter((s) => c[s] || s === 'online').map((s) => (
                  <span key={s} className="itr-pill" style={{ color: s === 'online' ? token.colorText : token[STATUS[s].token] }}>
                    <StatusShape status={s} /> <b className="infra-num">{c[s]}</b> {translate(STATUS[s].label)}
                  </span>
                ))}
              </Space>
              <Tooltip title={translate('refresh_status')}>
                <Button icon={<ReloadOutlined />} onClick={plan.reload} />
              </Tooltip>
              <Tooltip title={translate('fullscreen')}>
                <Button icon={<FullscreenOutlined />} onClick={() => (fullscreen.active ? fullscreen.exit() : fullscreen.enter())} />
              </Tooltip>
            </>
          }
        />

        <div className="itr-layout">
          <div className="itr-plan" style={{ borderColor: token.colorBorderSecondary }}>
            <PlanCard map={plan.map} points={plan.points} selectedId={selected?.id} onOpen={open}>
              {TEMPERATURE_SENSORS.map((s) => (
                // Cảm biến ở nửa phải bản vẽ: neo cạnh phải để nhãn không tràn ra ngoài
                <div
                  key={s.id}
                  className={`im-overlay${s.x > planWidth * 0.6 ? ' is-right' : ''}`}
                  style={s.x > planWidth * 0.6 ? { right: planWidth - s.x, top: s.y } : { left: s.x, top: s.y }}
                >
                  <TemperatureBadge value={temps[s.id]?.value} label={s.label} />
                </div>
              ))}
            </PlanCard>
          </div>

          <PlanStatusPanel points={plan.points} onOpen={open}>
            <div className="plan-panel-section">
              <Text type="secondary" className="plan-panel-title">
                {translate('room_temperature')}
              </Text>
              {TEMPERATURE_SENSORS.map((s) => (
                <TemperatureBadge key={s.id} value={temps[s.id]?.value} label={s.label} large />
              ))}
            </div>
          </PlanStatusPanel>
        </div>
      </div>

      <DeviceQuickModal
        open={!!selected}
        device={selected}
        mapKey={IT_ROOM_MAP_KEY}
        onClose={() => setSelected(null)}
        onPinged={(st) => selected && plan.setOverride(selected.id, st)}
      />
    </FullScreen>
  );
}
