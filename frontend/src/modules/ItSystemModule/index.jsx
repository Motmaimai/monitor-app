import { useCallback, useEffect, useMemo, useState } from 'react';
import { Button, Card, Tooltip, Typography } from 'antd';
import { FullscreenOutlined, ReloadOutlined, SlidersOutlined } from '@ant-design/icons';
import { FullScreen, useFullScreenHandle } from 'react-full-screen';
import { Link } from 'react-router-dom';
import useLanguage from '@/locale/useLanguage';
import { useMonitorContext } from '@/context/monitor';
import { request } from '@/request';
import { formatDatetime } from '@/utils/helpers';
import { DeviceQuickModal, ErrorState, LoadingState, PageHeader, PlanCard, usePlanData } from '@/components/infra';
import TopServers from '@/modules/OverviewModule/components/TopServers';
import TypeCards from './TypeCards';
import DeviceGroups from './DeviceGroups';
import PingRanking from './PingRanking';
import DiskUsage from './DiskUsage';
import './it-system.css';

const { Text } = Typography;
const FACTORY_MAP_KEY = 'map_all_fac_canvas';
// Giữ hành vi cũ: định kỳ ping lại các server bật "Báo cáo" (trước đây 5 giây/lần, nay 60 giây/lần)
const SERVER_PING_MS = 60 * 1000;

/** IT System: tổng quan hệ thống IT toàn nhà máy (thiết bị bật "Báo cáo"). */
export default function ItSystemModule() {
  const translate = useLanguage();
  const { state, monitorContextAction } = useMonitorContext();
  const fullscreen = useFullScreenHandle();
  const plan = usePlanData(FACTORY_MAP_KEY);
  const [selected, setSelected] = useState(null);

  useEffect(() => {
    if (state.isFullScreen) fullscreen.enter();
  }, [state.isFullScreen]);

  useEffect(() => {
    const ping = () => request.get({ entity: 'server/pingAll?isReport=true' });
    ping();
    if (!state.isAuto) return undefined;
    const id = setInterval(ping, SERVER_PING_MS);
    return () => clearInterval(id);
  }, [state.isAuto]);

  // Giống cây thiết bị cũ: chỉ thiết bị bật "Báo cáo"
  const devices = useMemo(() => (plan.overview?.devices || []).filter((d) => d.isReport), [plan.overview]);
  const open = useCallback((d) => setSelected(d), []);

  return (
    <FullScreen handle={fullscreen} onChange={(on) => !on && monitorContextAction.isFullScreen.stop()} className="its-fullscreen">
      <div className="its">
        <PageHeader
          icon={<SlidersOutlined />}
          title={translate('nav_it_system')}
          subtitle={
            <Text type="secondary" style={{ fontSize: 12 }}>
              {translate('it_system_subtitle')}
              {plan.overview?.generatedAt ? ` · ${translate('updated_at')} ${formatDatetime(plan.overview.generatedAt)}` : ''}
            </Text>
          }
          extra={
            <>
              <Tooltip title={translate('refresh_status')}>
                <Button icon={<ReloadOutlined />} onClick={plan.reload} />
              </Tooltip>
              <Tooltip title={translate('fullscreen')}>
                <Button icon={<FullscreenOutlined />} onClick={() => (fullscreen.active ? fullscreen.exit() : fullscreen.enter())} />
              </Tooltip>
            </>
          }
        />

        {!plan.overview ? (
          <LoadingState rows={6} />
        ) : (
          <div className="infra-stack">
            <TypeCards devices={devices} />

            <div className="its-main">
              <Card
                size="small"
                className="infra-section its-map"
                title={plan.map?.title || translate('it_system_diagram')}
                extra={
                  <Link to={`/infra-map?map=${FACTORY_MAP_KEY}`} style={{ fontSize: 12 }}>
                    {translate('nav_infra_map')}
                  </Link>
                }
                styles={{ body: { padding: 0, flex: 1, minHeight: 0, display: 'flex' } }}
              >
                {plan.error && !plan.map ? (
                  <ErrorState message={plan.error} onRetry={plan.retry} />
                ) : plan.map ? (
                  <PlanCard map={plan.map} points={plan.points} selectedId={selected?.id} onOpen={open} />
                ) : (
                  <LoadingState rows={8} />
                )}
              </Card>
              <DeviceGroups devices={devices} onOpen={open} />
            </div>

            <div className="its-bottom">
              <PingRanking devices={devices} onOpen={open} />
              <TopServers />
              <DiskUsage />
            </div>
          </div>
        )}
      </div>

      <DeviceQuickModal
        open={!!selected}
        device={selected}
        mapKey={selected?.x != null ? FACTORY_MAP_KEY : undefined}
        onClose={() => setSelected(null)}
        onPinged={(st) => selected?.x != null && plan.setOverride(selected.id, st)}
      />
    </FullScreen>
  );
}
