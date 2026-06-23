import { Group, Text } from '@antv/react-g';
import { stringConnect } from '@/utils/helpers';
import { useEffect, useState } from 'react';
import { request } from '@/request';

import './style.css';

export function Temperature({ x, y, id, number = 0, isAuto = true, ip }) {
  const [temperature, setTemperature] = useState(0);
  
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
    <Group>
      <Text x={x + 45} y={y + 25} text={`IP : ${ip}`} />
      <Text x={x + 45} y={y + 55} text={stringConnect(temperature)} />
    </Group>
  );
}
