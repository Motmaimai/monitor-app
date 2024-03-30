import useLanguage from '@/locale/useLanguage';
import { Button, Card, Switch, Tooltip } from 'antd';
import { useEffect, useRef, useState } from 'react';
import { monitor } from '@/redux/monitor/actions';
import { useDispatch, useSelector } from 'react-redux';
import { selectCurrentItem, selectMapItems, selectPingMapItems } from '@/redux/monitor/selectors';
import { BASE_URL } from '@/config/serverApiConfig';
import Loading from '@/components/Loading';
import { useMonitorContext } from '@/context/monitor';

export default function Map({ room, htmlEx }) {
  const translate = useLanguage();
  const [image, setImage] = useState();
  const [html, setHtml] = useState();
  const dispatch = useDispatch();

  const { state, monitorContextAction } = useMonitorContext();
  const { isAuto } = state;

  const { result: mapResult } = useSelector(selectMapItems);
  const { result: currentResult } = useSelector(selectCurrentItem);
  const { result: pingMapResult, isLoading } = useSelector(selectPingMapItems);

  const mapPoint = () => {
    let result = [];
    if (pingMapResult != null) {
      pingMapResult.forEach((element, index) => {
        result.push(<Point key={index} config={element} handClick={navigatePoint} />);
      });
      setHtml(result);
    }
  };

  const navigatePoint = (ip4, type) => {
    // modalFullScreen.open();
    // dispatch(monitor.findIp({ entity: type, ip4: ip4 }));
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
    <>
      <Loading isLoading={false}>
        <div className="bg-layout">
          <div
            className="room"
            style={{
              height: '100%',
              minHeight: `${mapResult?.height}px`,
              width: `${mapResult?.width}px`,
            }}
          >
            <img
              src={image}
              alt="Map"
              className="map-image"
              width={mapResult?.width}
              height={mapResult?.height}
            />
            {html}
            {htmlEx}
          </div>
        </div>
      </Loading>
    </>
  );
}

const Point = ({ config, handClick }) => {
  const { x, y, ip4, title, status, time, type } = config;
  return (
    <Tooltip placement="top" title={title}>
      <div
        onClick={() => {
          handClick(ip4, type);
        }}
        style={{ left: x, top: y }}
        className={
          status ? (time > 300 ? 'point-map warning' : 'point-map normal') : 'point-map disconnect'
        }
      ></div>
    </Tooltip>
  );
};
