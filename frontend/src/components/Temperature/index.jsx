import useLanguage from '@/locale/useLanguage';
import './style.css';
import { selectSnmpItems } from '@/redux/monitor/selectors';
import { useDispatch, useSelector } from 'react-redux';
import { useEffect, useState } from 'react';
import { monitor } from '@/redux/monitor/actions';

export function Temperature({ x = 0, y = 0 }) {
  const { result: snmpResult, isLoading } = useSelector(selectSnmpItems);
  const [temperature, setTemperature] = useState(0);
  const [html, setHtml] = useState(0);
  // const { oid, entity, id } = config;

  const translate = useLanguage();
  const dispatch = useDispatch();

  useEffect(() => {
    if (snmpResult != null) {
      setTemperature(snmpResult);
      if (snmpResult < 270) {
        setHtml(<div className="image-icon icon-case-2"></div>);
      } else if (snmpResult == 270) {
        setHtml(<div className="image-icon icon-case-1"></div>);
      } else {
        setHtml(<div className="image-icon icon-case-3"></div>);
      }
    }
  }, [snmpResult]);

  useEffect(() => {
    dispatch(
      monitor.snmp({
        oid: '1.3.6.1.4.1.318.1.1.1.2.3.2.0',
        entity: 'ups',
        id: '6600e0b6cc32a2f216f43b5c',
      })
    );
  }, []);
  return (
    <div className="temperature" style={{ left: x, top: y }}>
      {html}
      <div className="label">
        <p>{temperature / 10 + 0.5} °C</p>
      </div>
    </div>
  );
}
