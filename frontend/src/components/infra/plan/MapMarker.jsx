import { memo } from 'react';
import { Tooltip } from 'antd';
import { typeIcon, STATUS } from '@/components/infra';

/**
 * Marker thiết bị trên bản vẽ. Vị trí theo toạ độ ảnh (x, y) - tâm marker trùng toạ độ đã lưu,
 * giống điểm tròn của MapCanvas cũ. Kích thước giữ cố định khi zoom nhờ biến CSS --inv của stage.
 * memo: chỉ render lại khi dữ liệu của chính marker đổi.
 */
function MapMarker({ id, x, y, type, status, title, ip4, statusLabel, selected, dimmed, editable, onPointerDown }) {
  const Icon = typeIcon(type);
  const meta = STATUS[status] || STATUS.unknown;
  return (
    <Tooltip title={`${title || ip4} · ${ip4} · ${statusLabel}`} mouseEnterDelay={0.25}>
      <div
        className={`im-marker is-${meta.shape} is-${status}${selected ? ' is-selected' : ''}${
          dimmed ? ' is-dimmed' : ''
        }${editable ? ' is-editable' : ''}`}
        style={{ left: x, top: y }}
        data-id={id}
        role="button"
        aria-label={`${title || ip4} ${statusLabel}`}
        onPointerDown={(e) => onPointerDown(e, id)}
      >
        <span className="im-marker-body">
          <Icon />
        </span>
        <span className="im-marker-label">{title || ip4}</span>
      </div>
    </Tooltip>
  );
}

export default memo(MapMarker);
