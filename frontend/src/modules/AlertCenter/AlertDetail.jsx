import { useState } from 'react';
import { Alert, Button, Collapse, Descriptions, Drawer, Empty, Input, Pagination, Select, Space, Spin, Tag, Timeline, Typography, message } from 'antd';
import { useNavigate } from 'react-router-dom';
import { Link } from 'react-router-dom';
import useLanguage from '@/locale/useLanguage';
import useInfraResource from '@/components/infra/useInfraResource';
import { canAccess } from '@/apps/navigation';
import { alertMutation, duration, severityColor, statusColor } from './api';
export default function AlertDetail({ id, onClose, onChanged, canManage, role }) {
  const t = useLanguage();
  const navigate = useNavigate();
  const detail = useInfraResource(id ? `monitoring/incidents/${id}` : null, { auto: true });
  const tech = useInfraResource('monitoring/technicians', { enabled: !!id && canManage });
  const [eventPage, setEventPage] = useState(1);
  const events = useInfraResource(id && eventPage > 1 ? `monitoring/incidents/${id}/timeline?page=${eventPage}&items=50` : null);
  const [note, setNote] = useState('');
  const [assignedTo, setAssignedTo] = useState(undefined);
  const [busy, setBusy] = useState(false);
  const r = detail.data;
  const act = async (action, payload = {}) => {
    setBusy(true);
    try { await alertMutation(`incidents/${id}/actions`, { action, ...payload }); setNote(''); detail.refresh(); events.refresh(); onChanged(); }
    catch (error) { message.error(error.response?.data?.message || t('ac_action_failed')); }
    finally { setBusy(false); }
  };
  const receipt = async () => {
    setBusy(true);
    try { await alertMutation('receipts', { ids: [id], read: !r.read }); detail.refresh(); onChanged(); }
    catch { message.error(t('ac_action_failed')); } finally { setBusy(false); }
  };
  const date = value => value ? new Date(value).toLocaleString() : '—';
  const timeline = eventPage === 1 ? r?.events : events.data;
  return <Drawer width={760} open={!!id} onClose={onClose} title={t('ac_details')} destroyOnClose>
    {detail.error && <Alert type="error" message={t('ac_load_failed')} action={<Button onClick={detail.refresh}>{t('refresh')}</Button>} />}
    {detail.loading && !r ? <Spin /> : r && <>
      <div className="alert-detail-section">
        <Space wrap><Tag color={severityColor[r.severity]}>{r.severity}</Tag><Tag color={statusColor[r.status]}>{r.status}</Tag><Tag>{r.acknowledgement}</Tag></Space>
        <Typography.Title level={4}>{r.message}</Typography.Title>
        <Descriptions size="small" column={{ xs: 1, sm: 2 }} bordered items={[
          { key: 'device', label: t('ac_device'), children: r.deviceName || r.ip4 },
          { key: 'ip', label: 'IP', children: <Typography.Text copyable>{r.ip4}</Typography.Text> },
          { key: 'resource', label: t('ac_resource'), children: r.resourceId || '—' },
          { key: 'source', label: t('ac_source'), children: r.source },
          { key: 'first', label: t('ac_first'), children: date(r.firstDetectedAt) },
          { key: 'last', label: t('ac_last'), children: date(r.lastDetectedAt) },
          { key: 'duration', label: t('ac_duration'), children: duration(r) },
          { key: 'count', label: t('ac_occurrences'), children: r.occurrenceCount },
          { key: 'recovered', label: t('ac_recovered'), children: date(r.recoveredAt) },
          { key: 'assigned', label: t('ac_assigned'), children: r.assignedName || '—' },
        ]} />
      </div>
      <Space wrap className="alert-detail-section">
        <Button loading={busy} onClick={receipt}>{t(r.read ? 'ac_mark_unread' : 'ac_mark_read')}</Button>
        {canManage && r.acknowledgement === 'UNACKNOWLEDGED' && <Button type="primary" loading={busy} onClick={() => act('acknowledge')}>{t('ac_acknowledge')}</Button>}
        {canManage && r.status === 'RECOVERED' && <Button loading={busy} onClick={() => act('close')}>{t('ac_close')}</Button>}
        {canManage && r.status === 'CLOSED' && <Button loading={busy} onClick={() => act('reopen')}>{t('ac_reopen')}</Button>}
        {['ups', 'switch', 'server', 'nvr', 'hub'].includes(r.deviceType) && canAccess(role, `/${r.deviceType}`) && <Button onClick={() => navigate(`/${r.deviceType}/monitor/${encodeURIComponent(r.ip4)}`)}>{t('ac_view_device')}</Button>}
      </Space>
      {canManage && <div className="alert-detail-section"><h4>{t('ac_assign')}</h4>
        <Space.Compact style={{ width: '100%' }}><Select allowClear showSearch optionFilterProp="label" style={{ flex: 1 }} placeholder={t('ac_assigned')} value={assignedTo === undefined ? r.assignedTo : assignedTo} onChange={value => setAssignedTo(value || null)} options={(tech.data || []).map(x => ({ value: x._id, label: `${x.name} ${x.surname || ''}` }))} /><Button loading={busy} onClick={() => act('assign', { assignedTo: assignedTo === undefined ? r.assignedTo || null : assignedTo })}>{t('save')}</Button></Space.Compact>
        <h4 style={{ marginTop: 16 }}>{t('ac_note')}</h4><Input.TextArea maxLength={2000} showCount rows={3} value={note} onChange={event => setNote(event.target.value)} /><Button style={{ marginTop: 12 }} disabled={!note.trim()} loading={busy} onClick={() => act('note', { note: note.trim() })}>{t('ac_add_note')}</Button>
      </div>}
      <Collapse className="alert-detail-section" items={[{ key: 'technical', label: t('ac_technical'), children: <pre className="alert-diagnostic">{JSON.stringify(r.diagnostics || {}, null, 2)}</pre> }]} />
      {!!r.related?.length && <div className="alert-detail-section"><h4>{t('ac_related')}</h4><Typography.Paragraph type="secondary">{t('ac_related_notice')}</Typography.Paragraph>{r.related.map(item => <div key={item._id}><Tag color={severityColor[item.severity]}>{item.severity}</Tag><Link to={`/alerts?incident=${item._id}`}>{item.message}</Link></div>)}</div>}
      <div className="alert-detail-section"><h4>{t('ac_timeline')}</h4>
        {events.error && <Alert type="error" message={t('ac_load_failed')} />}
        {timeline?.length ? <Timeline items={timeline.map(event => ({ key: event._id, color: event.kind === 'RECOVERED' ? 'green' : 'blue', children: <><strong>{t(`ac_event_${event.kind.toLowerCase()}`)}</strong><div>{event.text}</div><Typography.Text type="secondary">{date(event.created)}{event.actorId?.name ? ` · ${event.actorId.name} ${event.actorId.surname || ''}` : ''}</Typography.Text></> }))} /> : <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} />}
        {r.eventCount > 50 && <Pagination size="small" current={eventPage} total={r.eventCount} pageSize={50} showSizeChanger={false} onChange={setEventPage} />}
      </div>
    </>}
  </Drawer>;
}
