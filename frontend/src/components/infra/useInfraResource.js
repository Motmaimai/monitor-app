import { useCallback, useEffect, useState } from 'react';
import axios from 'axios';
import { API_BASE_URL } from '@/config/serverApiConfig';

// One request at a time. Poll only the active view and stop on unmount/device change.
export default function useInfraResource(entity, { enabled = true, auto = false, interval = 30000 } = {}) {
  const [revision, setRevision] = useState(0);
  const [state, setState] = useState({ data: null, loading: true, error: false, updatedAt: null });
  const refresh = useCallback(() => setRevision((value) => value + 1), []);
  useEffect(() => {
    if (!entity || !enabled) return undefined;
    let active = true;
    let timer;
    const controller = new AbortController();
    setState({ data: null, loading: true, error: false, updatedAt: null });
    const load = async () => {
      if (!active) return;
      setState((previous) => ({ ...previous, loading: true }));
      try {
        const response = await axios.get(`${API_BASE_URL}${entity.replace(/^\//, '')}`, {
          signal: controller.signal, timeout: 30000, withCredentials: true,
          headers: { token: window.localStorage.getItem('token') },
        });
        if (response.data?.success !== true || response.data.result == null) throw new Error('Unavailable');
        if (active) setState({ data: response.data.result, pagination: response.data.pagination, loading: false, error: false, updatedAt: Date.now() });
      } catch {
        if (active) setState((previous) => ({ ...previous, loading: false, error: true }));
      } finally {
        if (active && auto) timer = setTimeout(() => {
          if (document.hidden) schedule(); else load();
        }, interval);
      }
    };
    const schedule = () => {
      if (active && auto) timer = setTimeout(() => { if (document.hidden) schedule(); else load(); }, interval);
    };
    load();
    return () => { active = false; clearTimeout(timer); controller.abort(); };
  }, [entity, enabled, auto, interval, revision]);
  return { ...state, refresh };
}
