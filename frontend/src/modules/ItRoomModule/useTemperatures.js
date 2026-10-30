import { useEffect, useState } from 'react';
import { request } from '@/request';
import { TEMPERATURE_OID, TEMPERATURE_SENSORS } from './config';

const REFRESH_MS = 30 * 1000;

/** Đọc nhiệt độ các cảm biến (SNMP qua UPS). Trả về { [id]: { value, at, error } } */
export default function useTemperatures(isAuto) {
  const [values, setValues] = useState({});

  useEffect(() => {
    let alive = true;
    const load = () =>
      Promise.all(
        TEMPERATURE_SENSORS.map((s) =>
          // request.get (không phải request.snmp) để không bật thông báo lỗi mỗi lần làm mới
          request.get({ entity: `ups/snmp/${s.id}/${TEMPERATURE_OID}` }).then((res) => {
            const raw = res?.success && (typeof res.result === 'number' || typeof res.result === 'string') ? Number(res.result) : NaN;
            return [s.id, isNaN(raw) ? { value: null, error: true, at: new Date() } : { value: raw / 10 + s.offset, at: new Date() }];
          })
        )
      ).then((entries) => alive && setValues(Object.fromEntries(entries)));
    load();
    const id = isAuto ? setInterval(load, REFRESH_MS) : null;
    return () => {
      alive = false;
      if (id) clearInterval(id);
    };
  }, [isAuto]);

  return values;
}
