import { Typography, theme } from 'antd';
import { RightOutlined } from '@ant-design/icons';
import { Link } from 'react-router-dom';
import { DEVICE_TYPES, DeviceTypeIcon, STATUS, STATUS_ORDER } from '@/components/infra';
import StatusTile from './StatusTile';

const { Text } = Typography;

/** Khu của một loại thiết bị: tiêu đề + tỉ lệ online + thanh trạng thái + lưới ô thiết bị. */
export default function TypeSection({ type, devices, visible, loading, error, translate, onOpen, canOpenList }) {
  const { token } = theme.useToken();
  const counts = { online: 0, warning: 0, offline: 0, unknown: 0 };
  devices.forEach((d) => {
    counts[d.status]++;
  });
  const total = devices.length;
  const up = counts.online + counts.warning;

  return (
    <section className="dsb-section" style={{ borderColor: token.colorBorderSecondary, background: token.colorBgContainer }}>
      <header className="dsb-section-head">
        <div className="dsb-section-title">
          <DeviceTypeIcon type={type} style={{ fontSize: 16, color: token.colorTextSecondary }} />
          <Text strong style={{ fontSize: 15 }}>
            {translate(DEVICE_TYPES[type].label)}
          </Text>
          <Text className="dsb-ratio" type="secondary">
            <b style={{ color: counts.offline ? token.colorError : token.colorText }}>{up}</b>/{total}{' '}
            {translate('responding')}
          </Text>
        </div>
        <div className="dsb-counts">
          {STATUS_ORDER.filter((s) => counts[s]).map((s) => (
            <span key={s} className="dsb-count" style={{ color: s === 'online' ? token.colorTextSecondary : token[STATUS[s].token] }}>
              {counts[s]} {translate(STATUS[s].label).toLowerCase()}
            </span>
          ))}
          {canOpenList && (
            <Link to={DEVICE_TYPES[type].path} className="dsb-list-link">
              {translate('open_list')} <RightOutlined />
            </Link>
          )}
        </div>
      </header>

      <div className="dsb-bar" style={{ background: token.colorFillSecondary }}>
        {total > 0 &&
          ['offline', 'warning', 'unknown', 'online'].map((s) =>
            counts[s] ? <span key={s} style={{ flex: counts[s], background: token[STATUS[s].token] }} /> : null
          )}
      </div>

      {error ? (
        <Text type="danger" style={{ fontSize: 12 }}>
          {translate('load_failed')}
        </Text>
      ) : loading && !total ? (
        <div className="dsb-grid">
          {Array.from({ length: 6 }, (_, i) => (
            <div key={i} className="dsb-tile is-skeleton" style={{ background: token.colorFillQuaternary }} />
          ))}
        </div>
      ) : visible.length ? (
        <div className="dsb-grid">
          {visible.map((d) => (
            <StatusTile key={d._id || d.ip4} device={d} translate={translate} onOpen={onOpen} />
          ))}
        </div>
      ) : (
        <Text type="secondary" style={{ fontSize: 12 }}>
          {total ? translate('no_problem_in_group') : translate('no_report_devices')}
        </Text>
      )}
    </section>
  );
}
