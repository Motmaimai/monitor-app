import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Button, Input, Segmented, Space, Typography, theme } from 'antd';
import {
  CheckCircleFilled,
  CloseCircleFilled,
  ExclamationCircleFilled,
  ReloadOutlined,
  SearchOutlined,
  WindowsOutlined,
} from '@ant-design/icons';
import { FullScreen, useFullScreenHandle } from 'react-full-screen';
import { useNavigate } from 'react-router-dom';
import useLanguage from '@/locale/useLanguage';
import useCanAccess from '@/hooks/useCanAccess';
import { useMonitorContext } from '@/context/monitor';
import { request } from '@/request';
import { formatDatetime } from '@/utils/helpers';
import { DEVICE_TYPES, PageHeader, STATUS_ORDER, TYPE_ORDER, detailPath, statusFromPingResult } from '@/components/infra';
import TypeSection from './TypeSection';
import './style.css';

const { Text } = Typography;
// pingAll vừa trả trạng thái đã lưu vừa kích hoạt lượt ping mới ở backend,
// nên làm mới 60 giây/lần là đủ (trang /network cũ gọi 5 giây/lần).
const REFRESH_MS = 60 * 1000;

/**
 * Bảng trạng thái thiết bị (NOC board): nhìn một lần biết thiết bị nào đang có vấn đề.
 * Giữ nguyên nguồn dữ liệu cũ: {type}/pingAll?isReport=true (chỉ thiết bị bật "Báo cáo").
 */
export default function DeviceModule() {
  const translate = useLanguage();
  const { token } = theme.useToken();
  const navigate = useNavigate();
  const can = useCanAccess();
  const fullscreen = useFullScreenHandle();
  const { state, monitorContextAction } = useMonitorContext();

  const [data, setData] = useState({});
  const [loading, setLoading] = useState(true);
  const [updatedAt, setUpdatedAt] = useState(null);
  const [filter, setFilter] = useState('all');
  const [query, setQuery] = useState('');
  const [density, setDensity] = useState('normal');
  const alive = useRef(true);

  const load = useCallback(async () => {
    setLoading(true);
    const results = await Promise.all(
      TYPE_ORDER.map((type) => request.get({ entity: `${type}/pingAll?isReport=true` }))
    );
    if (!alive.current) return;
    const next = {};
    TYPE_ORDER.forEach((type, i) => {
      const res = results[i];
      next[type] = {
        error: !res?.success,
        items: (Array.isArray(res?.result) ? res.result : []).map((r) => ({
          ...r,
          type,
          status: statusFromPingResult(r),
          time: r.status ? r.time : null,
        })),
      };
    });
    setData(next);
    setUpdatedAt(new Date());
    setLoading(false);
  }, []);

  useEffect(() => {
    alive.current = true;
    load();
    return () => {
      alive.current = false;
    };
  }, [load]);

  useEffect(() => {
    if (!state.isAuto) return undefined;
    const id = setInterval(load, REFRESH_MS);
    return () => clearInterval(id);
  }, [state.isAuto, load]);

  useEffect(() => {
    if (state.isFullScreen) fullscreen.enter();
  }, [state.isFullScreen]);

  const all = useMemo(() => TYPE_ORDER.flatMap((t) => data[t]?.items || []), [data]);
  const totals = useMemo(() => {
    const c = { online: 0, warning: 0, offline: 0, unknown: 0 };
    all.forEach((d) => {
      c[d.status]++;
    });
    return c;
  }, [all]);

  const matches = (d) => {
    const q = query.trim().toLowerCase();
    if (filter === 'problem' && d.status === 'online') return false;
    return !q || (d.title || '').toLowerCase().includes(q) || (d.ip4 || '').includes(q);
  };
  // Thiết bị có vấn đề luôn đứng đầu mỗi khu; cùng trạng thái thì giữ thứ tự "location" như cũ.
  const sortDevices = (list) =>
    [...list].sort(
      (a, b) => STATUS_ORDER.indexOf(a.status) - STATUS_ORDER.indexOf(b.status) || (a.location || 0) - (b.location || 0)
    );

  const openDevice = useCallback(
    (d) => {
      const path = detailPath(d.type, d.ip4);
      if (can(path)) navigate(path);
    },
    [navigate, can]
  );

  // Kết luận tổng: mất kết nối > cảnh báo > bình thường
  const headline = totals.offline
    ? { level: 'error', icon: <CloseCircleFilled />, text: `${totals.offline} ${translate('devices_down')}` }
    : totals.warning
    ? { level: 'warning', icon: <ExclamationCircleFilled />, text: `${totals.warning} ${translate('devices_slow')}` }
    : { level: 'success', icon: <CheckCircleFilled />, text: translate('all_devices_ok') };
  const headColor = { error: token.colorError, warning: token.colorWarning, success: token.colorSuccess }[headline.level];
  const headBg = { error: token.colorErrorBg, warning: token.colorWarningBg, success: token.colorSuccessBg }[headline.level];

  const sectionsWithProblems = TYPE_ORDER.filter((t) => (data[t]?.items || []).some((d) => d.status !== 'online'));

  return (
    <FullScreen handle={fullscreen} onChange={(on) => !on && monitorContextAction.isFullScreen.stop()} className="dsb-fullscreen">
      <div className={`dsb${density === 'compact' ? ' is-compact' : ''}`}>
        <PageHeader
          icon={<WindowsOutlined />}
          title={translate('nav_device_status')}
          subtitle={translate('device_board_subtitle')}
          extra={
            <>
              <Input
                allowClear
                prefix={<SearchOutlined />}
                placeholder={translate('search_device_placeholder')}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                style={{ width: 220 }}
              />
              <Segmented
                value={filter}
                onChange={setFilter}
                options={[
                  { value: 'all', label: translate('all') },
                  { value: 'problem', label: translate('needs_attention') },
                ]}
              />
              <Segmented
                value={density}
                onChange={setDensity}
                options={[
                  { value: 'normal', label: translate('density_normal') },
                  { value: 'compact', label: translate('density_compact') },
                ]}
              />
              <Button icon={<ReloadOutlined />} loading={loading && !!updatedAt} onClick={load} aria-label={translate('refresh')} />
            </>
          }
        />

        <div className="dsb-headline" style={{ background: headBg, borderColor: headColor }}>
          <span className="dsb-headline-main" style={{ color: headColor }}>
            {headline.icon}
            <span>{loading && !updatedAt ? translate('loading') : headline.text}</span>
          </span>
          <Space size={18} wrap className="dsb-headline-stats">
            <span>
              <b>{all.length}</b> {translate('devices_lower')}
            </span>
            {totals.warning > 0 && headline.level === 'error' && (
              <span style={{ color: token.colorWarning }}>
                <b>{totals.warning}</b> {translate('status_warning').toLowerCase()}
              </span>
            )}
            {totals.unknown > 0 && (
              <span>
                <b>{totals.unknown}</b> {translate('status_unknown').toLowerCase()}
              </span>
            )}
            {sectionsWithProblems.length > 0 && (
              <span>
                {translate('affected_groups')}:{' '}
                {sectionsWithProblems.map((t) => translate(DEVICE_TYPES[t].label)).join(', ')}
              </span>
            )}
            {updatedAt && (
              <Text type="secondary" style={{ fontSize: 12 }}>
                {translate('updated_at')} {formatDatetime(updatedAt)}
                {state.isAuto ? ` · ${translate('auto_every_minute')}` : ''}
              </Text>
            )}
          </Space>
        </div>

        <div className="dsb-sections">
          {TYPE_ORDER.map((type) => {
            const items = data[type]?.items || [];
            return (
              <TypeSection
                key={type}
                type={type}
                devices={items}
                visible={sortDevices(items.filter(matches))}
                loading={loading}
                error={data[type]?.error}
                translate={translate}
                onOpen={openDevice}
                canOpenList={can(DEVICE_TYPES[type].path)}
              />
            );
          })}
        </div>
      </div>
    </FullScreen>
  );
}
