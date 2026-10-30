import { memo } from 'react';
import { Tooltip, theme } from 'antd';
import { formatDatetime } from '@/utils/helpers';
import { STATUS, StatusShape, timeAgo } from '@/components/infra';

/** Ô trạng thái của 1 thiết bị trên bảng: viền + hình dạng theo trạng thái, tên, IP, phản hồi. */
function StatusTile({ device, translate, onOpen }) {
  const { token } = theme.useToken();
  const meta = STATUS[device.status] || STATUS.unknown;
  const color = token[meta.token];
  const metric =
    device.status === 'offline'
      ? device.lastAliveAt
        ? `${translate('down_for')} ${timeAgo(device.lastAliveAt)}`
        : translate('status_offline')
      : device.time != null
      ? `${device.time} ms`
      : '—';

  const tip = (
    <div style={{ fontSize: 12 }}>
      <b>{device.title || device.ip4}</b> · {device.ip4}
      <br />
      {translate(meta.label)}
      {device.time != null && device.status !== 'offline' ? ` · ${device.time} ms` : ''}
      {device.lastAliveAt && (
        <>
          <br />
          {translate('last_seen')}: {formatDatetime(device.lastAliveAt)}
        </>
      )}
      {device.checkedAt && (
        <>
          <br />
          {translate('checked_at')}: {formatDatetime(device.checkedAt)}
        </>
      )}
    </div>
  );

  return (
    <Tooltip title={tip} mouseEnterDelay={0.3}>
      <button
        type="button"
        className={`dsb-tile is-${device.status}`}
        style={{
          // Ô bình thường để trung tính, chỉ ô có sự cố mới tô màu để nổi bật
          borderColor: device.status === 'online' ? token.colorBorderSecondary : color,
          borderLeftColor: device.status === 'online' ? token.colorBorderSecondary : color,
          background:
            device.status === 'offline'
              ? token.colorErrorBg
              : device.status === 'warning'
              ? token.colorWarningBg
              : token.colorBgContainer,
        }}
        onClick={() => onOpen(device)}
      >
        <span className="dsb-tile-top">
          <StatusShape status={device.status} />
          <span className="dsb-tile-name">{device.title || device.ip4}</span>
        </span>
        <span className="dsb-tile-bottom" style={{ color: token.colorTextSecondary }}>
          <span className="dsb-tile-ip">{device.ip4}</span>
          <span
            className="dsb-tile-metric"
            style={{ color: device.status === 'online' ? token.colorTextSecondary : color }}
          >
            {metric}
          </span>
        </span>
      </button>
    </Tooltip>
  );
}

export default memo(StatusTile);
