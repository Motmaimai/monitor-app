import dayjs from 'dayjs';

import useLanguage from '@/locale/useLanguage';
import { Card, Switch, Tooltip } from 'antd';
import { useEffect, useRef, useState } from 'react';
import { request } from '@/request';
import { monitor } from '@/redux/monitor/actions';
import { useDispatch, useSelector } from 'react-redux';
import { selectMapItems } from '@/redux/monitor/selectors';
import { BASE_URL } from '@/config/serverApiConfig';

export default function MapImage() {
  const translate = useLanguage();
  const [isAuto, setIsAuto] = useState(false);
  const [image, setImage] = useState();
  const [html, setHtml] = useState();
  const dispatch = useDispatch();

  const { result: mapResult } = useSelector(selectMapItems);

  useEffect(() => {
    let result = [];
    mapResult?.point.forEach((element) => {
      result.push(
        <Point x={element.x} y={element.y} ip={element.ip4} title={element.title} isAuto={isAuto} />
      );
    });
    setHtml(result);
    setImage(BASE_URL + mapResult?.photo);
  }, [mapResult]);

  useEffect(() => {
    dispatch(monitor.map({ key: 'it_room' }));
  }, []);

  const handIsAuto = (checked) => {
    setIsAuto(checked);
  };
  return (
    <>
      <div className="note-layout">
        <div className="group">
          <div className="note-point active"></div>
          <span>OK</span>
        </div>
        <div className="group">
          <div className="note-point inactive"></div>
          <span>NG</span>
        </div>
        <div className="group">
          <Switch
            checkedChildren={translate('auto')}
            unCheckedChildren={translate('not_auto')}
            onChange={handIsAuto}
          />
        </div>
      </div>
      <div className="bg-layout">
        <div className="room">
          <img
            src={image}
            alt="Map"
            className="map-image"
            width={mapResult?.width}
            height={mapResult?.height}
          />
          {html}
        </div>
      </div>
    </>
  );
}

const Point = ({ x, y, ip, title, isAuto = false }) => {
  const [active, setActive] = useState(false);

  const pingIp = () => {
    if (ip == null || ip == 'null') {
      setActive(false);
    } else {
      let url = `/common/pingIp/${ip}`;
      request.get({ entity: url }).then((res) => {
        if (res.success) {
          setActive(res.success);
        }
      });
    }
  };

  useEffect(() => {
    if (isAuto) {
      const intervalId = setInterval(() => {
        pingIp();
      }, 1000 * 5); // in milliseconds
      return () => clearInterval(intervalId);
    }
  }, [isAuto]);

  useEffect(() => {
    pingIp();
  }, [ip]);

  return (
    <Tooltip placement="top" title={title}>
      <div
        style={{ left: x, top: y }}
        className={active ? 'point-map active' : 'point-map inactive'}
      ></div>
    </Tooltip>
  );
};
