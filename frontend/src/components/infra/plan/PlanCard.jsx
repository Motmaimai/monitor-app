import { useCallback, useRef } from 'react';
import { Button, Tooltip } from 'antd';
import { CompressOutlined, MinusOutlined, PlusOutlined } from '@ant-design/icons';
import useLanguage from '@/locale/useLanguage';
import { BASE_URL } from '@/config/serverApiConfig';
import { STATUS } from '../status';
import PlanViewport from './PlanViewport';

/**
 * Bản vẽ chỉ xem (Phòng IT, IT System): viewport + nút zoom nổi ở góc.
 * Bấm marker -> onOpen(point). children: lớp phủ đặt theo toạ độ ảnh.
 */
export default function PlanCard({ map, points, selectedId, onOpen, children }) {
  const translate = useLanguage();
  const viewport = useRef(null);
  const statusLabel = useCallback((s) => translate(STATUS[s]?.label || 'status_unknown'), [translate]);
  const onSelect = useCallback(
    (id) => {
      if (!id) return;
      const p = points.find((x) => x.id === id);
      if (p) onOpen(p);
    },
    [points, onOpen]
  );

  return (
    <div className="plan-card">
      <div className="plan-toolbar">
        <Tooltip title={translate('zoom_in')}>
          <Button size="small" icon={<PlusOutlined />} onClick={() => viewport.current?.zoomIn()} />
        </Tooltip>
        <Tooltip title={translate('zoom_out')}>
          <Button size="small" icon={<MinusOutlined />} onClick={() => viewport.current?.zoomOut()} />
        </Tooltip>
        <Tooltip title={translate('fit_to_screen')}>
          <Button size="small" icon={<CompressOutlined />} onClick={() => viewport.current?.fit()} />
        </Tooltip>
      </div>
      <PlanViewport
        ref={viewport}
        imageUrl={map?.photo ? BASE_URL + map.photo : null}
        width={Number(map?.width) || 1600}
        height={Number(map?.height) || 900}
        points={points}
        selectedId={selectedId}
        statusLabel={statusLabel}
        onSelect={onSelect}
        problemLabels
        labelZoom={1}
      >
        {children}
      </PlanViewport>
    </div>
  );
}
