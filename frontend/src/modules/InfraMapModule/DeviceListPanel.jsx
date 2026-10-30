import { useMemo } from 'react';
import { Checkbox, Input, Segmented, Typography, theme } from 'antd';
import { SearchOutlined } from '@ant-design/icons';
import useLanguage from '@/locale/useLanguage';
import { DeviceTypeIcon, STATUS, STATUS_ORDER, StatusShape, TYPE_ORDER } from '@/components/infra';

const { Text } = Typography;

/** Danh sách thiết bị trên bản vẽ đang chọn + bộ lọc loại/trạng thái + tìm kiếm. */
export default function DeviceListPanel({
  points,
  visibleIds,
  filters,
  onFilters,
  selectedId,
  onSelect,
  unplaced,
  placingDevice,
  onStartPlacing,
  editMode,
}) {
  const translate = useLanguage();
  const { token } = theme.useToken();

  const typeCounts = useMemo(() => {
    const c = {};
    points.forEach((p) => {
      c[p.type] = (c[p.type] || 0) + 1;
    });
    return c;
  }, [points]);
  const statusCounts = useMemo(() => {
    const c = {};
    points.forEach((p) => {
      c[p.status] = (c[p.status] || 0) + 1;
    });
    return c;
  }, [points]);

  const listed = points
    .filter((p) => visibleIds.has(p.id))
    .sort((a, b) => STATUS_ORDER.indexOf(a.status) - STATUS_ORDER.indexOf(b.status) || (a.title || '').localeCompare(b.title || ''));

  const toggle = (key, value, checked) => {
    const set = new Set(filters[key]);
    if (checked) set.add(value);
    else set.delete(value);
    onFilters({ ...filters, [key]: [...set] });
  };

  return (
    <div className="im-panel im-panel-left" style={{ borderColor: token.colorBorderSecondary, background: token.colorBgContainer }}>
      {editMode && (
        <Segmented
          block
          size="small"
          value={filters.tab}
          onChange={(tab) => onFilters({ ...filters, tab })}
          options={[
            { value: 'placed', label: `${translate('on_plan')} (${points.length})` },
            { value: 'unplaced', label: `${translate('not_placed')} (${unplaced.length})` },
          ]}
          style={{ marginBottom: 8 }}
        />
      )}
      <Input
        allowClear
        size="small"
        prefix={<SearchOutlined />}
        placeholder={translate('search_device_placeholder')}
        value={filters.q}
        onChange={(e) => onFilters({ ...filters, q: e.target.value })}
      />

      {filters.tab === 'unplaced' && editMode ? (
        <div className="im-list">
          <Text type="secondary" style={{ fontSize: 12, display: 'block', margin: '8px 0' }}>
            {translate('place_hint')}
          </Text>
          {unplaced
            .filter((d) => {
              const q = (filters.q || '').toLowerCase();
              return !q || (d.title || '').toLowerCase().includes(q) || (d.ip4 || '').includes(q);
            })
            .map((d) => (
              <button
                type="button"
                key={`${d.type}-${d._id}`}
                className={`im-list-item${placingDevice && placingDevice._id === d._id ? ' is-active' : ''}`}
                onClick={() => onStartPlacing(d)}
              >
                <StatusShape status={d.status} />
                <DeviceTypeIcon type={d.type} style={{ color: token.colorTextTertiary }} />
                <span className="im-list-text">
                  <span className="infra-ellipsis">{d.title || d.ip4}</span>
                  <small>{d.ip4}</small>
                </span>
              </button>
            ))}
        </div>
      ) : (
        <>
          <div className="im-filter-group">
            <Text type="secondary" className="im-filter-title">
              {translate('device_type')}
            </Text>
            {TYPE_ORDER.filter((t) => typeCounts[t]).map((t) => (
              <Checkbox key={t} checked={filters.types.includes(t)} onChange={(e) => toggle('types', t, e.target.checked)}>
                <DeviceTypeIcon type={t} withLabel /> <span className="im-count">{typeCounts[t]}</span>
              </Checkbox>
            ))}
          </div>
          <div className="im-filter-group">
            <Text type="secondary" className="im-filter-title">
              {translate('status')}
            </Text>
            {STATUS_ORDER.filter((s) => statusCounts[s]).map((s) => (
              <Checkbox key={s} checked={filters.statuses.includes(s)} onChange={(e) => toggle('statuses', s, e.target.checked)}>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                  <StatusShape status={s} /> {translate(STATUS[s].label)}
                </span>{' '}
                <span className="im-count">{statusCounts[s]}</span>
              </Checkbox>
            ))}
          </div>
          <div className="im-list">
            {listed.map((p) => (
              <button
                type="button"
                key={p.id}
                className={`im-list-item${p.id === selectedId ? ' is-active' : ''}`}
                onClick={() => onSelect(p.id, true)}
              >
                <StatusShape status={p.status} />
                <DeviceTypeIcon type={p.type} style={{ color: token.colorTextTertiary }} />
                <span className="im-list-text">
                  <span className="infra-ellipsis">{p.title || p.ip4}</span>
                  <small>{p.ip4}</small>
                </span>
              </button>
            ))}
            {!listed.length && (
              <Text type="secondary" style={{ fontSize: 12, padding: 8, display: 'block' }}>
                {translate('no_data')}
              </Text>
            )}
          </div>
        </>
      )}
    </div>
  );
}
