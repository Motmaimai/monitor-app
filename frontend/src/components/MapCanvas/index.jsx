import useLanguage from '@/locale/useLanguage';
import Loading from '@/components/Loading';
import { Canvas, Image } from '@antv/react-g';
import { useEffect, useState } from 'react';
import { Renderer as CanvasRenderer } from '@antv/g-canvas';
import { BASE_URL } from '@/config/serverApiConfig';
import { monitor } from '@/redux/monitor/actions';
import { useDispatch, useSelector } from 'react-redux';
import { useMonitorContext } from '@/context/monitor';
import { selectMapItems, selectPingMapItems } from '@/redux/monitor/selectors';
import CircleDisconnect from '../AnimatedCircle/Disconnect';
import CircleNormal from '../AnimatedCircle/Normal';
import CircleWarning from '../AnimatedCircle/Warning';
import { useNavigate } from 'react-router-dom';
import PingModal from '../MonitorModal/PingModal';
import useScreenSize from '@/hooks/useScreenSize';
import useIsMobile from '@/hooks/useIsMobile';

const renderer = new CanvasRenderer();

export default function MapCanvas({ room, fullHeight = false, fullWidth = false, htmlEx }) {
  const translate = useLanguage();
  const navigate = useNavigate();

  const [image, setImage] = useState();
  const [html, setHtml] = useState();

  const dispatch = useDispatch();

  const { state, monitorContextAction } = useMonitorContext();
  const { isAuto, isFullScreen } = state;
  const { modalPing } = monitorContextAction;

  const { result: mapResult } = useSelector(selectMapItems);
  const { result: pingMapResult, isLoading } = useSelector(selectPingMapItems);
  const isMobile = useIsMobile(1600);
  const screenSize = useScreenSize();

  const mapPoint = () => {
    let result = [];
    if (pingMapResult != null) {
      pingMapResult.forEach((element, index) => {
        if (element.status) {
          if (element.time >= 300) {
            result.push(
              <CircleWarning
                handClick={() => {
                  handClick(element);
                }}
                key={index}
                cx={element.x}
                cy={element.y}
                r={7}
              />
            );
          } else {
            result.push(
              <CircleNormal
                handClick={() => {
                  handClick(element);
                }}
                key={index}
                cx={element.x}
                cy={element.y}
                r={7}
              />
            );
          }
        } else {
          result.push(
            <CircleDisconnect
              handClick={() => {
                handClick(element);
              }}
              key={index}
              cx={element.x}
              cy={element.y}
              r={7}
            />
          );
        }
      });
      setHtml(result);
    }
  };

  const handClick = (element) => {
    modalPing.open(element);
  };

  useEffect(() => {
    mapPoint();
  }, [pingMapResult]);

  useEffect(() => {
    setImage(BASE_URL + mapResult?.photo);
  }, [mapResult]);

  useEffect(() => {
    if (isAuto) {
      const intervalId = setInterval(() => {
        dispatch(monitor.pingMap({ key: room }));
      }, 1000 * 5); // in milliseconds
      return () => clearInterval(intervalId);
    }
  }, [isAuto]);

  const dispatcher = () => {
    setHtml(null);
    dispatch(monitor.map({ key: room }));
    dispatch(monitor.pingMap({ key: room }));
  };

  useEffect(() => {
    const controller = new AbortController();
    dispatcher();
    return () => {
      controller.abort();
    };
  }, []);

  return (
    <Loading isLoading={false}>
      <div
        className={(fullHeight ? 'full-height' : fullWidth ? 'full-width' : '') + ' map-canvas'}
        style={{ width: isMobile ? screenSize.width - 200 : '100%' }}
      >
        <Canvas
          width={mapResult?.width || 1600}
          height={mapResult?.height || 900}
          renderer={renderer}
        >
          {/* Use forEach to render circles */}
          <Image
            x={0}
            y={0}
            width={mapResult?.width || 1600}
            height={mapResult?.height || 900}
            src={image}
          />
          {html}
          {htmlEx}
        </Canvas>
      </div>
      <PingModal />
    </Loading>
  );
}
