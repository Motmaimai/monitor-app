import dayjs from 'dayjs';

import useLanguage from '@/locale/useLanguage';
import { Card, Switch, Tooltip } from 'antd';
import { useEffect, useRef, useState } from 'react';
import { monitor } from '@/redux/monitor/actions';
import { useDispatch, useSelector } from 'react-redux';
import { selectMapItems, selectPingMapItems } from '@/redux/monitor/selectors';
import { BASE_URL } from '@/config/serverApiConfig';
import Loading from '@/components/Loading';
import { useNavigate } from 'react-router-dom';
import { Temperature } from '@/components/Temperature';

export default function MapImageTwo() {
  const translate = useLanguage();
  const [isAuto, setIsAuto] = useState(false);
  const [image, setImage] = useState();
  const [html, setHtml] = useState();
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const { result: mapResult } = useSelector(selectMapItems);

  const { result: pingMapResult, isLoading } = useSelector(selectPingMapItems);

  const handIsAuto = (checked) => {
    setIsAuto(checked);
  };

  const mapPoint = () => {
    let result = [];
    if (pingMapResult != null) {
      pingMapResult.forEach((element, index) => {
        result.push(
          <Point
            key={index}
            x={element.x}
            y={element.y}
            ip={element.ip4}
            title={element.title}
            status={element.status}
            // handClick={navigatePoint(element.type, element.ip4)}
          />
        );
      });
      setHtml(result);
    }
  };

  const navigatePoint = (type, ip4) => {
    let url = `${type}/ip/${ip4}`;
    navigate(`${url}`);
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
        dispatch(monitor.pingMap({ key: 'it_room_2' }));
      }, 1000 * 5); // in milliseconds
      return () => clearInterval(intervalId);
    }
  }, [isAuto]);

  useEffect(() => {
    dispatch(monitor.map({ key: 'it_room_2' }));
    dispatch(monitor.pingMap({ key: 'it_room_2' }));
  }, []);

  return (
    <>
      <Loading isLoading={isLoading}>
        <div className="note-layout">
          <div className="note-right">
            <div className="group">
              <div className="list-note-point">
                <div className="note-point active"></div>
                <span>OK</span>
              </div>
              <div className="list-note-point">
                <div className="note-point inactive"></div>
                <span>NG</span>
              </div>
            </div>
            <div className="group">
              <Switch
                checkedChildren={translate('auto')}
                unCheckedChildren={translate('not_auto')}
                onChange={handIsAuto}
              />
            </div>
          </div>
        </div>
        <div className="bg-layout">
          <div
            className="room"
            style={{ height: `${mapResult?.height}px`, width: `${mapResult?.width}px` }}
          >
            <img
              src={image}
              alt="Map"
              className="map-image"
              width={mapResult?.width}
              height={mapResult?.height}
            />
            {html}
            <Temperature x={22} y={749} />
            <Temperature x={1023} y={749} />
          </div>
        </div>
      </Loading>
    </>
  );
}

const Point = ({ x, y, ip, title, status, handClick }) => {
  return (
    <Tooltip placement="top" title={title}>
      <div
        onClick={handClick}
        style={{ left: x, top: y }}
        className={status ? 'point-map active' : 'point-map inactive'}
      ></div>
    </Tooltip>
  );
};
