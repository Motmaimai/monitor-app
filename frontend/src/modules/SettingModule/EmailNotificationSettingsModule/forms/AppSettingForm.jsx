import { Form, Input, InputNumber,  Card, Row, Col } from 'antd';
import { MailOutlined } from '@ant-design/icons';

export default function AppSettingForm() {

  return (
    <Card title="Cấu hình Email Thông Báo" extra={<MailOutlined />}>
      <Row gutter={24}>
        {/* Cột trái */}
        <Col span={12}>
          <Form.Item name="smtp_host" label="SMTP Host" rules={[{ required: true }]}>
            <Input placeholder="ví dụ: mail.congty.com" />
          </Form.Item>
          <Form.Item name="smtp_user" label="Email người gửi" rules={[{ required: true, type: 'email' }]}>
            <Input placeholder="email-gui@congty.com" />
          </Form.Item>
        </Col>

        {/* Cột phải */}
        <Col span={12}>
          <Form.Item name="smtp_port" label="SMTP Port" rules={[{ required: true }]}>
            <InputNumber style={{ width: '100%' }} placeholder="ví dụ: 587" />
          </Form.Item>
          <Form.Item name="smtp_pass" label="Mật khẩu" rules={[{ required: true }]}>
            <Input.Password placeholder="Nhập mật khẩu" />
          </Form.Item>
        </Col>
      </Row>

      {/* Full width cho textarea */}
      <Form.Item 
        name="recipient_emails" 
        label="Email người nhận" 
        labelCol={{ span: 4 }} 
        wrapperCol={{ span: 20 }}
        rules={[{ required: true }]}
      >
        <Input.TextArea placeholder="user1@company.com, user2@company.com" rows={2} />
      </Form.Item>
    </Card>
  );
}