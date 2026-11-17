import { useEffect, useState } from 'react';
import { request } from '@/request';

export function useDebouncedValue(value, delay = 350) {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(timer);
  }, [value, delay]);
  return debounced;
}

export function useDatabaseResource(entity, params = {}, revision = 0) {
  const [state, setState] = useState({ loading: true, data: [], pagination: {} });
  const serialized = JSON.stringify(params);
  useEffect(() => {
    let active = true;
    if (!entity) { setState({ loading: false, data: [], pagination: {} }); return undefined; }
    const query = new URLSearchParams();
    Object.entries(JSON.parse(serialized)).forEach(([key, value]) => {
      if (value !== '' && value != null) query.set(key, value);
    });
    setState({ loading: true, data: [], pagination: {} });
    request.get({ entity: `${entity}?${query}` }).then((response) => {
      if (!active) return;
      if (!response?.success) throw new Error('Không tải được dữ liệu. Vui lòng thử lại.');
      setState({ loading: false, data: response.result, pagination: response.pagination || {} });
    }).catch(() => {
      if (active) setState({ loading: false, data: [], pagination: {}, error: 'Không tải được dữ liệu. Vui lòng thử lại.' });
    });
    return () => { active = false; };
  }, [entity, serialized, revision]);
  return state;
}
