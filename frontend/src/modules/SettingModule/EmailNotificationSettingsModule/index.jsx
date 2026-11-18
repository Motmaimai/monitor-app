import { useEffect, useState } from 'react';
import axios from 'axios';
import { Alert, Button, Card, Checkbox, Col, Form, Input, InputNumber, message, Row, Select, Space, Spin, Switch, Tabs } from 'antd';
import useInfraResource from '@/components/infra/useInfraResource';
import { API_BASE_URL } from '@/config/serverApiConfig';

export default function EmailNotificationSettingsModule() {
  const [form] = Form.useForm();
  const settings = useInfraResource('alert-email/settings');
  const [type, setType] = useState('server');
  const [event, setEvent] = useState('ACTIVE');
  const preview = useInfraResource(`alert-email/preview?type=${type}&event=${event}`);
  const [saving, setSaving] = useState(false);
  const [sendingTest, setSendingTest] = useState(false);
  const [testResult, setTestResult] = useState(null);
  const [testForm] = Form.useForm();
  const enabled = Form.useWatch('alert_email_enabled', form);
  useEffect(() => { if (settings.data) form.setFieldsValue(settings.data); }, [settings.data, form]);
  const save = async values => {
    setSaving(true);
    try {
      const response = await axios.patch(`${API_BASE_URL}alert-email/settings`, values, { withCredentials: true, timeout: 30000, headers: { token: window.localStorage.getItem('token') } });
      if (!response.data.success) throw new Error(response.data.message);
      message.success('Đã lưu cấu hình email'); settings.refresh(); preview.refresh();
    } catch (error) { message.error(error.response?.data?.message || 'Không thể lưu cấu hình'); }
    finally { setSaving(false); }
  };
  const sendTest = async values => {
    setSendingTest(true); setTestResult(null);
    try {
      const response = await axios.post(`${API_BASE_URL}alert-email/test`, values, { withCredentials: true, timeout: 45000, headers: { token: window.localStorage.getItem('token') } });
      setTestResult({ type: response.data.success ? 'success' : 'error', message: response.data.message });
    } catch (error) {
      setTestResult({ type: 'error', message: error.response?.data?.message || 'Chưa nhận được kết quả. Email có thể đã được gửi; kiểm tra hộp thư trước khi thử lại.' });
    } finally { setSendingTest(false); }
  };
  if (settings.loading) return <Spin />;
  if (settings.error) return <Alert type="error" message="Không thể tải cấu hình email. Cần quyền quản trị viên." action={<Button onClick={settings.refresh}>Thử lại</Button>} />;
  const field = (name, label, control = <Input />, rules = []) => <Form.Item name={name} label={label} rules={rules}>{control}</Form.Item>;
  return <div style={{ maxWidth: 1240 }}><Form form={form} layout="vertical" onFinish={save}>
    <Card title="Email cảnh báo hạ tầng" extra={<Form.Item name="alert_email_enabled" valuePropName="checked" noStyle><Switch checkedChildren="Bật" unCheckedChildren="Tắt" /></Form.Item>}>
      <Alert showIcon type={enabled ? 'success' : 'info'} message={enabled ? 'Đang bật gửi email cảnh báo' : 'Đã tắt gửi email cảnh báo'} description="Cảnh báo vẫn được lưu tại Alert Center. Thay đổi chỉ có hiệu lực sau khi lưu cấu hình." />
      <Tabs items={[
        { key: 'smtp', label: 'Máy chủ & người nhận', forceRender: true, children: <Row gutter={24}>
          <Col xs={24} md={12}>{field('smtp_host', 'SMTP Host')}{field('smtp_user', 'Email người gửi', <Input />, [{ type: 'email' }])}{field('smtp_pass', 'Mật khẩu SMTP', <Input.Password autoComplete="new-password" placeholder={settings.data.hasPassword ? 'Đã lưu — để trống để giữ nguyên' : 'Nhập mật khẩu'} />)}</Col>
          <Col xs={24} md={12}>{field('smtp_port', 'SMTP Port', <InputNumber min={1} max={65535} style={{ width: '100%' }} />)}{field('smtp_security', 'Bảo mật kết nối', <Select options={[{ value: 'auto', label: 'Auto · (cổng 587)' }, { value: 'starttls', label: 'STARTTLS bắt buộc · cổng 587' }, { value: 'tls', label: 'TLS · cổng 465' }]} />)}<p style={{ color: '#64748b' }}>Auto dùng STARTTLS khi máy chủ hỗ trợ; nếu không hỗ trợ, kết nối không mã hóa như code cũ. STARTTLS bắt buộc sẽ từ chối kết nối không hỗ trợ TLS.</p>{field('alert_email_brand', 'Tên hiển thị người gửi', <Input maxLength={80} />, [{ required: true }])}</Col>
          <Col span={24}>{field('recipient_emails', 'Email người nhận (phân cách bằng dấu phẩy)', <Input.TextArea rows={2} />)}{field('alert_email_dashboard_url', 'Địa chỉ dashboard (tùy chọn)', <Input placeholder="https://monitor.company.com" />)}</Col>
        </Row> },
        { key: 'policy', label: 'Chính sách gửi', forceRender: true, children: <>
          <p>Chọn hạng mục gửi email khi phát sinh sự cố và phục hồi. Không gửi lại ở mỗi lần kiểm tra.</p>
          <Row gutter={[16, 16]}>{settings.data.types.map(item => <Col xs={24} md={12} key={item.key}><Card size="small" title={item.label} extra={<Form.Item name={['alert_email_types', item.key]} valuePropName="checked" noStyle><Switch aria-label={`Email ${item.label}`} /></Form.Item>}>{item.title}</Card></Col>)}</Row>
          {field('alert_email_severities', 'Mức độ gửi cảnh báo', <Checkbox.Group options={[{ value: 'CRITICAL', label: 'Nghiêm trọng' }, { value: 'WARNING', label: 'Cảnh báo' }, { value: 'INFO', label: 'Thông tin' }]} />, [{ required: true, type: 'array', min: 1 }])}
          <Form.Item name="alert_email_recovery" label="Gửi email khi phục hồi" valuePropName="checked"><Switch /></Form.Item>
        </> },
        { key: 'templates', label: 'Mẫu email', children: <>
          <Space wrap><Select aria-label="Loại mẫu" value={type} onChange={setType} options={settings.data.types.map(item => ({ value: item.key, label: item.label }))} /><Select aria-label="Trạng thái mẫu" value={event} onChange={setEvent} options={[{ value: 'ACTIVE', label: 'Phát sinh cảnh báo' }, { value: 'RECOVERED', label: 'Đã phục hồi' }]} /></Space>
          <p>Dữ liệu minh họa · Dùng thương hiệu đã lưu · Xem trước không gửi email.</p>
          {preview.error ? <Alert type="error" message="Không thể tải mẫu" /> : preview.loading ? <Spin /> : <><strong>{preview.data.subject}</strong><iframe title="Xem trước email" sandbox="" referrerPolicy="no-referrer" style={{ width: '100%', height: 850, border: '1px solid #e2e8f0', borderRadius: 12, marginTop: 16 }} srcDoc={`<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'">${preview.data.html}`} /></>}
        </> },
      ]} />
      <Space style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 20 }}><Button onClick={() => form.setFieldsValue(settings.data)}>Hoàn tác</Button><Button type="primary" htmlType="submit" loading={saving}>Lưu cấu hình</Button></Space>
    </Card>
  </Form>
    <Card title="Gửi email mẫu · Kiểm tra SMTP" style={{ marginTop: 20 }}>
      <Alert type="info" showIcon message="Gửi một email thật tới địa chỉ nhận thử" description="Dùng cấu hình SMTP đã lưu, hoạt động cả khi tắt email cảnh báo và ở localhost. Hãy lưu thay đổi SMTP trước khi thử. Thư được gắn nhãn SMTP TEST và không tạo sự cố trong Alert Center." />
      <Form form={testForm} layout="vertical" onFinish={sendTest} initialValues={{ type: 'server', event: 'ACTIVE' }} style={{ marginTop: 20 }}>
        <Row gutter={24}>
          <Col xs={24} md={12}><Form.Item name="to" label="Email nhận thử" rules={[{ required: true, message: 'Nhập email nhận thử' }, { type: 'email', message: 'Email không hợp lệ' }]}><Input autoComplete="email" placeholder="your.name@company.com" /></Form.Item></Col>
          <Col xs={24} md={6}><Form.Item name="type" label="Mẫu thiết bị"><Select options={settings.data.types.map(item => ({ value: item.key, label: item.label }))} /></Form.Item></Col>
          <Col xs={24} md={6}><Form.Item name="event" label="Loại email"><Select options={[{ value: 'ACTIVE', label: 'Cảnh báo' }, { value: 'RECOVERED', label: 'Phục hồi' }]} /></Form.Item></Col>
        </Row>
        {testResult && <Alert showIcon {...testResult} style={{ marginBottom: 16 }} />}
        <Button type="primary" htmlType="submit" loading={sendingTest} disabled={saving}>Gửi email mẫu</Button>
      </Form>
    </Card>
  </div>;
}
