import { forwardRef, useCallback, useEffect, useImperativeHandle, useRef, useState } from 'react';
import { theme } from 'antd';
import MapMarker from './MapMarker';
import './plan.css';

const MIN_K = 0.05;
const MAX_K = 8;
const LABEL_ZOOM = 0.55; // dưới mức zoom này ẩn nhãn tên để bản vẽ không bị rối
const DRAG_THRESHOLD = 3;

const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

/**
 * Vùng hiển thị bản vẽ: zoom (lăn chuột / nút), pan (kéo nền), fit màn hình.
 * Toạ độ thiết bị luôn tính theo pixel của ảnh gốc (map.width x map.height), nên
 * đổi kích thước cửa sổ hay zoom không làm thay đổi toạ độ đã lưu.
 */
const PlanViewport = forwardRef(function PlanViewport(
  {
    imageUrl,
    width,
    height,
    points,
    selectedId,
    statusLabel,
    isDimmed = () => false,
    editMode = false,
    placing = false,
    onSelect,
    onMove,
    onPlace,
    // Bản vẽ chỉ xem: luôn hiện tên thiết bị có sự cố; tên thiết bị bình thường hiện khi zoom >= labelZoom
    problemLabels = false,
    labelZoom = LABEL_ZOOM,
    children,
  },
  ref
) {
  const { token } = theme.useToken();
  const viewportRef = useRef(null);
  // Zoom/pan cập nhật thẳng style của stage qua ref (không render lại React),
  // nên thao tác vẫn mượt khi có hàng trăm marker.
  const stageRef = useRef(null);
  const indicatorRef = useRef(null);
  const viewRef = useRef({ k: 1, x: 0, y: 0 });
  const invTimer = useRef(null);
  // Người dùng đã tự zoom/pan chưa: nếu chưa, tự fit lại khi khung thay đổi kích thước (fullscreen, thu gọn sidebar)
  const userMoved = useRef(false);

  const setView = useCallback((next) => {
    const v = typeof next === 'function' ? next(viewRef.current) : next;
    viewRef.current = v;
    const stage = stageRef.current;
    if (stage) {
      stage.style.transform = `translate(${v.x}px, ${v.y}px) scale(${v.k})`;
      // Bù tỉ lệ cho marker (giữ kích thước cố định) chỉ khi dừng zoom: cập nhật biến này
      // buộc tính lại style của mọi marker, làm mỗi khung hình chậm khi có hàng trăm marker.
      clearTimeout(invTimer.current);
      invTimer.current = setTimeout(() => {
        stage.style.setProperty('--inv', String(1 / viewRef.current.k));
        stage.classList.toggle('show-labels', viewRef.current.k >= labelZoom);
      }, 120);
    }
    if (indicatorRef.current) indicatorRef.current.textContent = `${Math.round(v.k * 100)}%`;
  }, []);
  const gesture = useRef(null);
  const [drag, setDrag] = useState(null); // { id, x, y } khi đang kéo marker

  const fit = useCallback(() => {
    const el = viewportRef.current;
    if (!el || !width || !height) return;
    const vw = el.clientWidth;
    const vh = el.clientHeight;
    const k = clamp(Math.min(vw / width, vh / height) * 0.98, MIN_K, MAX_K);
    userMoved.current = false;
    setView({ k, x: (vw - width * k) / 2, y: (vh - height * k) / 2 });
  }, [width, height, setView]);

  const zoomAt = useCallback((factor, cx, cy) => {
    const el = viewportRef.current;
    if (!el) return;
    const { k, x, y } = viewRef.current;
    const px = cx ?? el.clientWidth / 2;
    const py = cy ?? el.clientHeight / 2;
    const nk = clamp(k * factor, MIN_K, MAX_K);
    userMoved.current = true;
    setView({ k: nk, x: px - (px - x) * (nk / k), y: py - (py - y) * (nk / k) });
  }, [setView]);

  const centerOn = useCallback((px, py, minK = 1) => {
    const el = viewportRef.current;
    if (!el) return;
    const k = Math.max(viewRef.current.k, minK);
    userMoved.current = true;
    setView({ k, x: el.clientWidth / 2 - px * k, y: el.clientHeight / 2 - py * k });
  }, [setView]);

  useImperativeHandle(ref, () => ({
    fit,
    zoomIn: () => zoomAt(1.25),
    zoomOut: () => zoomAt(0.8),
    actualSize: () => {
      const el = viewportRef.current;
      if (!el) return;
      const { k, x, y } = viewRef.current;
      zoomAt(1 / k, el.clientWidth / 2, el.clientHeight / 2);
      return { k, x, y };
    },
    centerOn,
  }));

  useEffect(() => () => clearTimeout(invTimer.current), []);

  // Fit lần đầu và khi đổi bản vẽ
  useEffect(() => {
    fit();
  }, [fit, imageUrl]);

  useEffect(() => {
    const el = viewportRef.current;
    if (!el || typeof ResizeObserver === 'undefined') return undefined;
    const ro = new ResizeObserver(() => {
      if (!userMoved.current) fit();
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, [fit]);

  // Lăn chuột để zoom quanh vị trí con trỏ (listener non-passive để chặn cuộn trang)
  useEffect(() => {
    const el = viewportRef.current;
    if (!el) return undefined;
    const onWheel = (e) => {
      e.preventDefault();
      const rect = el.getBoundingClientRect();
      zoomAt(e.deltaY < 0 ? 1.15 : 1 / 1.15, e.clientX - rect.left, e.clientY - rect.top);
    };
    el.addEventListener('wheel', onWheel, { passive: false });
    return () => el.removeEventListener('wheel', onWheel);
  }, [zoomAt]);

  const toStage = (clientX, clientY) => {
    const rect = viewportRef.current.getBoundingClientRect();
    const { k, x, y } = viewRef.current;
    return {
      x: Math.round(clamp((clientX - rect.left - x) / k, 0, width)),
      y: Math.round(clamp((clientY - rect.top - y) / k, 0, height)),
    };
  };

  const onBackgroundDown = (e) => {
    if (e.button !== 0) return;
    viewportRef.current.setPointerCapture(e.pointerId);
    const v = viewRef.current;
    gesture.current = { kind: 'pan', sx: e.clientX, sy: e.clientY, vx: v.x, vy: v.y, moved: false };
  };

  const onMarkerDown = useCallback(
    (e, id) => {
      if (e.button !== 0) return;
      e.stopPropagation();
      viewportRef.current.setPointerCapture(e.pointerId);
      gesture.current = { kind: 'marker', id, sx: e.clientX, sy: e.clientY, moved: false };
    },
    []
  );

  const onPointerMove = (e) => {
    const g = gesture.current;
    if (!g) return;
    const dx = e.clientX - g.sx;
    const dy = e.clientY - g.sy;
    if (!g.moved && Math.hypot(dx, dy) < DRAG_THRESHOLD) return;
    g.moved = true;
    if (g.kind === 'pan') {
      userMoved.current = true;
      setView((v) => ({ ...v, x: g.vx + dx, y: g.vy + dy }));
    } else if (g.kind === 'marker' && editMode) {
      setDrag({ id: g.id, ...toStage(e.clientX, e.clientY) });
    }
  };

  const onPointerUp = (e) => {
    const g = gesture.current;
    gesture.current = null;
    if (!g) return;
    if (g.kind === 'marker') {
      if (g.moved && editMode && drag) onMove(drag.id, drag.x, drag.y);
      else if (!g.moved && onSelect) onSelect(g.id);
      setDrag(null);
    } else if (!g.moved) {
      if (placing && onPlace) onPlace(toStage(e.clientX, e.clientY));
      else if (onSelect) onSelect(null);
    }
  };

  return (
    <div
      ref={viewportRef}
      className={`im-viewport${placing ? ' is-placing' : ''}`}
      style={{ background: token.colorFillQuaternary }}
      onPointerDown={onBackgroundDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={() => {
        gesture.current = null;
        setDrag(null);
      }}
    >
      <div
        ref={stageRef}
        className={`im-stage${viewRef.current.k >= labelZoom ? ' show-labels' : ''}${problemLabels ? ' show-problem-labels' : ''}`}
        style={{
          width,
          height,
          transform: `translate(${viewRef.current.x}px, ${viewRef.current.y}px) scale(${viewRef.current.k})`,
          '--inv': 1 / viewRef.current.k,
        }}
      >
        {imageUrl && <img className="im-plan" src={imageUrl} width={width} height={height} alt="" draggable={false} />}
        {points.map((p) => {
          const pos = drag && drag.id === p.id ? drag : p;
          return (
            <MapMarker
              key={p.id}
              id={p.id}
              x={pos.x}
              y={pos.y}
              type={p.type}
              status={p.status}
              title={p.title}
              ip4={p.ip4}
              statusLabel={statusLabel(p.status)}
              selected={p.id === selectedId}
              dimmed={isDimmed(p)}
              editable={editMode}
              onPointerDown={onMarkerDown}
            />
          );
        })}
        {children}
      </div>
      <div
        ref={indicatorRef}
        className="im-zoom-indicator"
        style={{ background: token.colorBgElevated, color: token.colorTextSecondary }}
      />
    </div>
  );
});

export default PlanViewport;
