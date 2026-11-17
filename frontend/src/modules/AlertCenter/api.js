import axios from 'axios';
import { API_BASE_URL } from '@/config/serverApiConfig';
export async function alertMutation(path, body, method = 'post') {
  const response = await axios({ method, url: `${API_BASE_URL}monitoring/${path}`, data: body,
    timeout: 30000, withCredentials: true, headers: { token: localStorage.getItem('token') } });
  if (!response.data?.success) throw new Error(response.data?.message || 'Alert request failed');
  window.dispatchEvent(new Event('monitoring:changed'));
  return response.data.result;
}
export function duration(record, now = Date.now()) {
  if (!record?.firstDetectedAt) return '—';
  const ms = Math.max(0, (record.recoveredAt ? new Date(record.recoveredAt).getTime() : now) - new Date(record.firstDetectedAt).getTime());
  const minutes = Math.floor(ms / 60000);
  return minutes >= 1440 ? `${Math.floor(minutes / 1440)}d ${Math.floor(minutes % 1440 / 60)}h`
    : minutes >= 60 ? `${Math.floor(minutes / 60)}h ${minutes % 60}m` : `${minutes}m`;
}
export const severityColor = { CRITICAL: 'red', WARNING: 'gold', INFO: 'blue' };
export const statusColor = { ACTIVE: 'processing', RECOVERED: 'success', CLOSED: 'default' };
