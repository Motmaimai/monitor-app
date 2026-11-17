import { Col, Form, Input, Row, Switch } from 'antd';
import { useSelector } from 'react-redux';
import { selectCurrentAdmin } from '@/redux/auth/selectors';
import useLanguage from '@/locale/useLanguage';
import AutoCompleteAsync from '@/components/AutoCompleteAsync';
import DeviceFormSection from './DeviceFormSection';
import SnmpOidEditor from './SnmpOidEditor';

export default function InfrastructureDeviceForm({ entity }) {
  const t = useLanguage();
  const { role } = useSelector(selectCurrentAdmin);
  const snmp = entity === 'ups' || entity === 'switch';
  const credentials = entity === 'ups' || entity === 'nvr';
  const field = (name, label, input = <Input />, required = false, initialValue) => <Col xs={24} md={12} key={name}>
    <Form.Item name={name} label={t(label)} rules={[{ required }]} initialValue={initialValue}>{input}</Form.Item>
  </Col>;
  return <>
    <DeviceFormSection title={t('editor_identity')} description={t('editor_identity_description')}>
      <Row gutter={[20, 0]}>
        {field('ip4', 'ip4', <Input placeholder="192.168.1.10" autoComplete="off" />, true)}
        {field('title', 'title', <Input />, true)}
        {field('part', 'part', <AutoCompleteAsync entity="part" displayLabels={['name']} searchFields="name" />, true)}
        {field('location', 'location', <Input type="number" />, true, entity === 'switch' ? undefined : 1)}
      </Row>
    </DeviceFormSection>
    {snmp && <DeviceFormSection title={t('editor_snmp')} description={t('editor_snmp_description')}><Row gutter={[20, 0]}>
      {field('read_community', 'read_community', <Input.Password autoComplete="off" />, entity === 'ups')}
      {field('write_community', 'write_community', <Input.Password autoComplete="off" />, entity === 'ups')}
      {field('version', 'version', <Input />, entity === 'ups')}
    </Row></DeviceFormSection>}
    {credentials && <DeviceFormSection title={t('editor_access')} description={t(entity === 'ups' ? 'editor_access_optional' : 'editor_access_description')}><Row gutter={[20, 0]}>
      {entity === 'ups' && field('login_url', 'login_url')}
      {entity === 'ups' && field('pref_language', 'pref_language')}
      {field('login_username', 'login_username', <Input autoComplete="off" />, entity === 'nvr')}
      {field('login_password', 'login_password', <Input.Password autoComplete="new-password" visibilityToggle={entity !== 'nvr' || role === 'admin'} />, entity === 'nvr')}
      {entity === 'ups' && field('login_submit', 'login_submit')}
    </Row></DeviceFormSection>}
    {entity !== 'ups' && <DeviceFormSection title={t('editor_reporting')} description={t('editor_reporting_description')}>
      <div className="infra-editor-report"><div><strong>{t('is_report')}</strong><p>{t('editor_report_hint')}</p></div><Form.Item name="isReport" valuePropName="checked" initialValue={true} rules={[{ required: true }]}><Switch aria-label={t('is_report')} /></Form.Item></div>
    </DeviceFormSection>}
    {snmp && <DeviceFormSection title={t('config_snmp_oid')} description={t('editor_oid_description')}><SnmpOidEditor /></DeviceFormSection>}
  </>;
}
