import useLanguage from '@/locale/useLanguage';
import './style.css';
import { useEffect, useState } from 'react';
import { request } from '@/request';
import { useMonitorContext } from '@/context/monitor';

export function Temperature({ x = 0, y = 0, id, number = 0 }) {
  const translate = useLanguage();
  const [temperature, setTemperature] = useState(0);
  const [html, setHtml] = useState(0);

  const { state } = useMonitorContext();
  const { isAuto } = state;

  useEffect(() => {
    if (temperature == 0) {
      setHtml(<div className="image-icon icon-case-1"></div>);
    } else if (temperature < 27 && temperature > 0) {
      setHtml(<div className="image-icon icon-case-2"></div>);
    } else {
      setHtml(<div className="image-icon icon-case-3"></div>);
    }
  }, [temperature]);

  useEffect(() => {
    let oid = '1.3.6.1.4.1.318.1.1.1.2.3.2.0';
    request.snmp({ entity: 'ups', id, oid }).then((res) => {
      if (res.success) {
        if (res.result == null) {
          setTemperature(0);
        } else {
          setTemperature(res.result / 10 + parseFloat(number));
        }
      }
    });
  }, []);

  useEffect(() => {
    let oid = '1.3.6.1.4.1.318.1.1.1.2.3.2.0';
    if (isAuto) {
      const intervalId = setInterval(() => {
        request.snmp({ entity: 'ups', id, oid }).then((res) => {
          if (res.success) {
            if (res.result == null) {
              setTemperature(0);
            } else {
              setTemperature(res.result / 10 + parseFloat(number));
            }
          }
        });
      }, 1000 * 5); // in milliseconds
      return () => clearInterval(intervalId);
    }
  }, [isAuto]);

  return (
    <div className="temperature" style={{ left: x, top: y }}>
      {html}
      <div className="label">
        <p>{temperature} °C</p>
      </div>
    </div>
  );
}
