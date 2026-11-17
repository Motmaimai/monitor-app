import { useState } from 'react';
import { Alert, Button, Drawer, Form, Input, InputNumber, Select, Space, Switch, Table, Tag, message } from 'antd';
import { Link } from 'react-router-dom';
import { SettingOutlined } from '@ant-design/icons';
import useLanguage from '@/locale/useLanguage';
import AdministrationFrame from '@/components/administration/AdministrationFrame';
import useInfraResource from '@/components/infra/useInfraResource';
import { alertMutation, severityColor } from './api';
import './alert-center.css';
export default function AlertRules() {
  const t = useLanguage();
  const rules = useInfraResource('monitoring/rules');
  const [current, setCurrent] = useState(null);
  const [busy, setBusy] = useState(false);
  const [form] = Form.useForm();
  const edit = rule => { setCurrent(rule); form.setFieldsValue(rule); };
  const save = async values => {
    setBusy(true);
    try { await alertMutation(`rules/${current.ruleId}`, values, 'patch'); setCurrent(null); rules.refresh(); }
    catch (error) { message.error(error.response?.data?.message || t('ac_action_failed')); }
    finally { setBusy(false); }
  };
  return <AdministrationFrame title={t('ac_rules')} subtitle={t('ac_rules_description')} icon={<SettingOutlined />} extra={<Link to="/alerts"><Button>{t('ac_title')}</Button></Link>}>
    {rules.error && <Alert type="error" message={t('ac_load_failed')} action={<Button onClick={rules.refresh}>{t('refresh')}</Button>} />}
    <Alert type="info" showIcon message={t('ac_rules_notice')} style={{ marginBottom: 16 }} />
    <Table rowKey="ruleId" loading={rules.loading} dataSource={rules.data || []} scroll={{ x: 950 }} pagination={false} columns={[
      { title: t('ac_rule_id'), dataIndex: 'ruleId', render: (value, r) => <><strong>{r.name}</strong><div>{value}</div></> },
      { title: t('ac_source'), dataIndex: 'source' }, { title: t('ac_metric'), dataIndex: 'metric' },
      { title: t('ac_threshold'), render: (_, r) => `${r.operator} ${r.threshold}` },
      { title: t('ac_recovery_threshold'), dataIndex: 'recoveryThreshold' },
      { title: t('ac_severity'), dataIndex: 'severity', render: value => <Tag color={severityColor[value]}>{value}</Tag> },
      { title: t('status'), dataIndex: 'enabled', render: value => <Tag color={value ? 'green' : 'default'}>{t(value ? 'ac_enabled' : 'ac_disabled')}</Tag> },
      { title: t('actions'), render: (_, r) => <Button onClick={() => edit(r)}>{t('edit')}</Button> },
    ]} />
    <Drawer width={600} open={!!current} onClose={() => setCurrent(null)} title={t('ac_edit_rule')} destroyOnClose>
      <Form form={form} layout="vertical" onFinish={save}>
        <Form.Item name="name" label={t('name')} rules={[{ required: true }]}><Input maxLength={120} /></Form.Item>
        <Form.Item name="enabled" label={t('ac_enabled')} valuePropName="checked"><Switch /></Form.Item>
        <Form.Item name="severity" label={t('ac_severity')} rules={[{ required: true }]}><Select options={['CRITICAL', 'WARNING', 'INFO'].map(value => ({ value, label: value }))} /></Form.Item>
        <Form.Item name="targetIp" label={t('ac_target_ip')}><Input placeholder={t('ac_all_devices')} /></Form.Item>
        <div className="alert-rule-grid">{[['threshold', 'ac_threshold', 0, 604800], ['recoveryThreshold', 'ac_recovery_threshold', 0, 604800], ['failures', 'ac_failures', 1, 60], ['recoverySamples', 'ac_recovery_samples', 1, 60], ['cooldownSeconds', 'ac_cooldown', 0, 86400], ['maxAgeSeconds', 'ac_max_age', 60, 604800]].map(([key, label, min, max]) => <Form.Item key={key} name={key} label={t(label)} rules={[{ required: true }]}><InputNumber min={min} max={max} style={{ width: '100%' }} /></Form.Item>)}</div>
        <Form.Item name="channels" label={t('ac_channels')}><Select mode="multiple" options={[{ value: 'in-app', label: 'In-app' }]} /></Form.Item>
        <Space><Button onClick={() => setCurrent(null)}>{t('cancel')}</Button><Button htmlType="submit" type="primary" loading={busy}>{t('save')}</Button></Space>
      </Form>
    </Drawer>
  </AdministrationFrame>;
}
