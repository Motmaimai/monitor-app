import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Alert, Button, Modal, Select, Space, Tooltip, Typography, message } from 'antd';
import {
  CompressOutlined,
  DeploymentUnitOutlined,
  EditOutlined,
  ExpandOutlined,
  FullscreenOutlined,
  MinusOutlined,
  PlusOutlined,
  ReloadOutlined,
  SaveOutlined,
  CloseOutlined,
} from '@ant-design/icons';
import { useSearchParams } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { FullScreen, useFullScreenHandle } from 'react-full-screen';
import useLanguage from '@/locale/useLanguage';
import { request } from '@/request';
import { BASE_URL } from '@/config/serverApiConfig';
import { selectCurrentAdmin } from '@/redux/auth/selectors';
import { useMonitorContext } from '@/context/monitor';
import useInfraOverview from '@/hooks/useInfraOverview';
import rolesDef from '@/utils/rolesDef';
import { ErrorState, LoadingState, PageHeader, STATUS, statusFromPingResult } from '@/components/infra';
import PlanViewport from './PlanViewport';
import DeviceListPanel from './DeviceListPanel';
import DeviceInfoPanel from './DeviceInfoPanel';
import './infra-map.css';

const { Text } = Typography;
const PING_REFRESH_MS = 30 * 1000;
const POINT_TYPES = ['ups', 'switch', 'server', 'device', 'hub', 'nvr']; // enum của Map.point.type

const newer = (a, b) => new Date(a || 0).getTime() >= new Date(b || 0).getTime();

export default function InfraMapModule() {
  const translate = useLanguage();
  const [params, setParams] = useSearchParams();
  const { role } = useSelector(selectCurrentAdmin) || {};
  const canEdit = role === rolesDef.ADMIN; // map/update yêu cầu quyền admin ở backend
  const { state, monitorContextAction } = useMonitorContext();
  const fullscreen = useFullScreenHandle();
  const viewport = useRef(null);

  const { data: overview } = useInfraOverview();
  const [maps, setMaps] = useState(null);
  const [mapsError, setMapsError] = useState(null);
  const [pingByIp, setPingByIp] = useState({});
  const [overrides, setOverrides] = useState({});
  const [selectedId, setSelectedId] = useState(null);
  const [filters, setFilters] = useState({ q: '', types: [], statuses: [], tab: 'placed' });
  const [editMode, setEditMode] = useState(false);
  const [draft, setDraft] = useState(null);
  const [dirty, setDirty] = useState(false);
  const [placing, setPlacing] = useState(null);
  const [saving, setSaving] = useState(false);

  const mapKey = params.get('map');

  /* ---------- Tải danh sách bản vẽ ---------- */
  const loadMaps = useCallback(async () => {
    const res = await request.get({ entity: 'map/listAll' });
    if (res?.success) {
      setMaps(res.result || []);
      setMapsError(null);
    } else {
      setMapsError(res?.message || 'map/listAll');
    }
  }, []);

  useEffect(() => {
    loadMaps();
  }, [loadMaps]);

  const map = useMemo(() => {
    if (!maps?.length) return null;
    return maps.find((m) => m.key === mapKey) || maps[0];
  }, [maps, mapKey]);

  /* ---------- Trạng thái ping của các điểm trên bản vẽ (cùng API với Canvas cũ) ---------- */
  const loadPing = useCallback(async (key) => {
    if (!key) return;
    const res = await request.get({ entity: `map/pingAll/${key}` });
    if (res?.success && Array.isArray(res.result)) {
      const byIp = {};
      res.result.forEach((r) => {
        byIp[r.ip4] = {
          status: statusFromPingResult(r),
          time: r.status ? r.time : null,
          checkedAt: r.checkedAt,
          lastAliveAt: r.lastAliveAt,
        };
      });
      setPingByIp(byIp);
    }
  }, []);

  useEffect(() => {
    if (!map) return undefined;
    loadPing(map.key);
    if (!state.isAuto) return undefined;
    const id = setInterval(() => loadPing(map.key), PING_REFRESH_MS);
    return () => clearInterval(id);
  }, [map?.key, state.isAuto, loadPing]);

  useEffect(() => {
    if (state.isFullScreen) fullscreen.enter();
  }, [state.isFullScreen]);

  /* ---------- Điểm hiển thị = point của bản vẽ + trạng thái ---------- */
  const devicesByIp = useMemo(() => {
    const m = {};
    (overview?.devices || []).forEach((d) => {
      if (!m[d.ip4]) m[d.ip4] = d;
    });
    return m;
  }, [overview]);

  const rawPoints = editMode && draft ? draft : map?.point || [];

  const points = useMemo(
    () =>
      rawPoints.map((p, i) => {
        const id = p._id || p.__tmp || `p-${i}`;
        const device = devicesByIp[p.ip4] || null;
        const fromMap = pingByIp[p.ip4];
        const fromDevice = device && { status: device.status, time: device.time, checkedAt: device.checkedAt, lastAliveAt: device.lastAliveAt };
        let st = fromMap && fromDevice ? (newer(fromMap.checkedAt, fromDevice.checkedAt) ? fromMap : fromDevice) : fromMap || fromDevice;
        if (overrides[id]) st = { ...st, ...overrides[id] };
        return {
          id,
          title: p.title,
          ip4: p.ip4,
          x: Number(p.x) || 0,
          y: Number(p.y) || 0,
          type: p.type || device?.type || 'device',
          status: st?.status || 'unknown',
          time: st?.time ?? null,
          checkedAt: st?.checkedAt || null,
          lastAliveAt: st?.lastAliveAt || device?.lastAliveAt || null,
          device,
        };
      }),
    [rawPoints, devicesByIp, pingByIp, overrides]
  );

  const visibleIds = useMemo(() => {
    const q = filters.q.trim().toLowerCase();
    return new Set(
      points
        .filter((p) => !filters.types.length || filters.types.includes(p.type))
        .filter((p) => !filters.statuses.length || filters.statuses.includes(p.status))
        .filter((p) => !q || (p.title || '').toLowerCase().includes(q) || (p.ip4 || '').includes(q))
        .map((p) => p.id)
    );
  }, [points, filters]);

  const unplaced = useMemo(() => {
    const onPlan = new Set(points.map((p) => p.ip4));
    return (overview?.devices || []).filter((d) => !onPlan.has(d.ip4));
  }, [points, overview]);

  const selected = points.find((p) => p.id === selectedId) || null;

  // Mở từ Dashboard: /infra-map?map=key&ip=10.0.0.1 -> chọn và đưa thiết bị vào giữa
  const focusIp = params.get('ip');
  useEffect(() => {
    if (!focusIp || !points.length) return;
    const p = points.find((x) => x.ip4 === focusIp);
    if (p) {
      setSelectedId(p.id);
      setTimeout(() => viewport.current?.centerOn(p.x, p.y, 0.8), 50);
    }
  }, [focusIp, map?.key, points.length]);

  /* ---------- Thao tác ---------- */
  const changeMap = (key) => {
    const go = () => {
      setParams({ map: key });
      setSelectedId(null);
      setOverrides({});
      setEditMode(false);
      setDraft(null);
      setDirty(false);
      setPlacing(null);
    };
    if (dirty) {
      Modal.confirm({ title: translate('unsaved_changes'), content: translate('discard_changes_confirm'), onOk: go });
    } else go();
  };

  const onSelect = useCallback((id, center) => {
    setSelectedId(id);
    if (center && id) {
      const p = points.find((x) => x.id === id);
      if (p) viewport.current?.centerOn(p.x, p.y, 0.8);
    }
  }, [points]);

  const startEdit = () => {
    setDraft((map.point || []).map((p) => ({ ...p })));
    setEditMode(true);
    setDirty(false);
  };

  const stopEdit = () => {
    const done = () => {
      setEditMode(false);
      setDraft(null);
      setDirty(false);
      setPlacing(null);
      setFilters((f) => ({ ...f, tab: 'placed' }));
    };
    if (dirty) Modal.confirm({ title: translate('unsaved_changes'), content: translate('discard_changes_confirm'), onOk: done });
    else done();
  };

  const onMove = useCallback((id, x, y) => {
    setDraft((d) => d.map((p, i) => ((p._id || p.__tmp || `p-${i}`) === id ? { ...p, x, y } : p)));
    setDirty(true);
  }, []);

  const onPlace = ({ x, y }) => {
    if (!placing) return;
    const tmp = `new-${Date.now()}`;
    setDraft((d) => [
      ...d,
      {
        __tmp: tmp,
        title: placing.title || placing.ip4,
        ip4: placing.ip4,
        type: POINT_TYPES.includes(placing.type) ? placing.type : 'device',
        x,
        y,
      },
    ]);
    setDirty(true);
    setPlacing(null);
    setSelectedId(tmp);
    setFilters((f) => ({ ...f, tab: 'placed' }));
  };

  const onRemove = (id) => {
    Modal.confirm({
      title: translate('remove_from_plan'),
      content: translate('remove_point_confirm'),
      okButtonProps: { danger: true },
      onOk: () => {
        setDraft((d) => d.filter((p, i) => (p._id || p.__tmp || `p-${i}`) !== id));
        setDirty(true);
        setSelectedId(null);
      },
    });
  };

  const save = async () => {
    setSaving(true);
    // Giữ nguyên cấu trúc point hiện có: { _id, title, ip4, x, y, type, ping }
    const point = draft.map(({ __tmp, ...p }) => ({ ...p, x: Math.round(p.x), y: Math.round(p.y) }));
    const res = await request.update({ entity: 'map', id: map._id, jsonData: { point } });
    setSaving(false);
    if (res?.success) {
      setMaps((ms) => ms.map((m) => (m._id === map._id ? res.result : m)));
      setEditMode(false);
      setDraft(null);
      setDirty(false);
      setPlacing(null);
      setFilters((f) => ({ ...f, tab: 'placed' }));
    } else {
      message.error(translate('save_failed'));
    }
  };

  const statusLabel = useCallback((s) => translate(STATUS[s]?.label || 'status_unknown'), [translate]);
  const isDimmed = useCallback((p) => !visibleIds.has(p.id), [visibleIds]);

  if (mapsError && !maps) return <ErrorState message={mapsError} onRetry={loadMaps} />;
  if (!maps) return <LoadingState rows={10} />;

  const width = Number(map?.width) || 1600; // cùng giá trị mặc định với MapCanvas cũ
  const height = Number(map?.height) || 900;

  return (
    <div className="infra-map-page">
      <PageHeader
        icon={<DeploymentUnitOutlined />}
        title={translate('nav_infra_map')}
        subtitle={translate('infra_map_subtitle')}
        extra={
          <Select
            style={{ minWidth: 240 }}
            value={map?.key}
            onChange={changeMap}
            options={maps.map((m) => ({ value: m.key, label: m.title || m.key }))}
            placeholder={translate('floor_plans')}
          />
        }
      />

      {!map ? (
        <Alert type="info" showIcon message={translate('no_floor_plan')} />
      ) : (
        <FullScreen handle={fullscreen} onChange={(on) => !on && monitorContextAction.isFullScreen.stop()} className="im-fullscreen">
          <div className="im-workspace">
            <DeviceListPanel
              points={points}
              visibleIds={visibleIds}
              filters={filters}
              onFilters={setFilters}
              selectedId={selectedId}
              onSelect={onSelect}
              unplaced={unplaced}
              placingDevice={placing}
              onStartPlacing={setPlacing}
              editMode={editMode}
            />

            <div className="im-center">
              <div className="im-toolbar">
                <Space size={4} wrap>
                  <Tooltip title={translate('zoom_in')}>
                    <Button size="small" icon={<PlusOutlined />} onClick={() => viewport.current?.zoomIn()} />
                  </Tooltip>
                  <Tooltip title={translate('zoom_out')}>
                    <Button size="small" icon={<MinusOutlined />} onClick={() => viewport.current?.zoomOut()} />
                  </Tooltip>
                  <Tooltip title={translate('fit_to_screen')}>
                    <Button size="small" icon={<CompressOutlined />} onClick={() => viewport.current?.fit()} />
                  </Tooltip>
                  <Tooltip title="100%">
                    <Button size="small" icon={<ExpandOutlined />} onClick={() => viewport.current?.actualSize()} />
                  </Tooltip>
                  <Tooltip title={translate('fullscreen')}>
                    <Button
                      size="small"
                      icon={<FullscreenOutlined />}
                      onClick={() => (fullscreen.active ? fullscreen.exit() : fullscreen.enter())}
                    />
                  </Tooltip>
                  <Tooltip title={translate('refresh_status')}>
                    <Button size="small" icon={<ReloadOutlined />} onClick={() => loadPing(map.key)} />
                  </Tooltip>
                </Space>
                <Space size={6} wrap>
                  {placing && (
                    <Text type="warning" style={{ fontSize: 12 }}>
                      {translate('click_plan_to_place')}: <b>{placing.title || placing.ip4}</b>
                    </Text>
                  )}
                  {canEdit &&
                    (editMode ? (
                      <>
                        <Button size="small" icon={<CloseOutlined />} onClick={stopEdit}>
                          {translate('cancel')}
                        </Button>
                        <Button size="small" type="primary" icon={<SaveOutlined />} disabled={!dirty} loading={saving} onClick={save}>
                          {translate('save')}
                        </Button>
                      </>
                    ) : (
                      <Button size="small" icon={<EditOutlined />} onClick={startEdit}>
                        {translate('edit_positions')}
                      </Button>
                    ))}
                </Space>
              </div>
              {editMode && (
                <div className="im-edit-hint">{translate('edit_positions_hint')}</div>
              )}
              <PlanViewport
                ref={viewport}
                imageUrl={map.photo ? BASE_URL + map.photo : null}
                width={width}
                height={height}
                points={points}
                selectedId={selectedId}
                statusLabel={statusLabel}
                isDimmed={isDimmed}
                editMode={editMode}
                placing={!!placing}
                onSelect={onSelect}
                onMove={onMove}
                onPlace={onPlace}
              />
            </div>

            <DeviceInfoPanel
              point={selected}
              editMode={editMode}
              onClose={() => setSelectedId(null)}
              onRemove={onRemove}
              onPinged={(id, st) => setOverrides((o) => ({ ...o, [id]: st }))}
            />
          </div>
        </FullScreen>
      )}
    </div>
  );
}
