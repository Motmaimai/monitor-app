import { useEffect, useRef } from 'react';
import { Button, Card, Col, Divider, Form, Input, Row, Select, Switch, Upload } from 'antd';

import useLanguage from '@/locale/useLanguage';
import { DeleteOutlined, PlusOutlined, UploadOutlined } from '@ant-design/icons';

export default function MapForm({ current = null }) {
  const translate = useLanguage();
  const addField = useRef(false);

  useEffect(() => {
    addField.current.click();
  }, []);

  return (
    <>
      <Row gutter={[12, 0]}>
        <Col className="gutter-row" span={24}>
          <Form.Item
            name="title"
            label={translate('title')}
            rules={[
              {
                required: true,
              },
            ]}
          >
            <Input />
          </Form.Item>
        </Col>
        <Col className="gutter-row" span={24}>
          <Form.Item
            name="key"
            label={translate('key')}
            rules={[
              {
                required: true,
              },
            ]}
          >
            <Input />
          </Form.Item>
        </Col>
        <Col className="gutter-row" span={12}>
          <Form.Item
            name="width"
            label={translate('width')}
            rules={[
              {
                required: true,
              },
            ]}
          >
            <Input type="number" />
          </Form.Item>
        </Col>
        <Col className="gutter-row" span={12}>
          <Form.Item
            name="height"
            label={translate('height')}
            rules={[
              {
                required: true,
              },
            ]}
          >
            <Input type="number" />
          </Form.Item>
        </Col>
        <Col className="gutter-row" span={12}>
          <Form.Item
            name="isMobile"
            valuePropName="checked"
            initialValue={true}
            label={translate('is_mobile')}
            rules={[
              {
                required: true,
              },
            ]}
          >
            <Switch checkedChildren={translate('yes')} unCheckedChildren={translate('no')} />
          </Form.Item>
        </Col>
      </Row>
      <Form.Item
        name="file"
        label={translate('Photo')}
        valuePropName="fileList"
        getValueFromEvent={(e) => e.fileList}
      >
        <Upload beforeUpload={() => false} accept="image/*" maxCount={1} listType="picture">
          <Button icon={<UploadOutlined />}>{translate('click_to_upload')}</Button>
        </Upload>
      </Form.Item>
      <Card title={translate('point_config')} bordered={false}>
        <Row gutter={[12, 0]}>
          <Col className="gutter-row" span={24}>
            <Form.List name="point">
              {(fields, { add, remove }) => (
                <>
                  {fields.map((field) => (
                    <PointTree
                      key={field.key}
                      remove={remove}
                      field={field}
                      current={current}
                    ></PointTree>
                  ))}
                  <Form.Item>
                    <Button
                      type="dashed"
                      onClick={() => add()}
                      block
                      icon={<PlusOutlined />}
                      ref={addField}
                    >
                      {translate('Add field')}
                    </Button>
                  </Form.Item>
                </>
              )}
            </Form.List>
          </Col>
        </Row>
      </Card>
    </>
  );
}

const PointTree = ({ field, remove }) => {
  const translate = useLanguage();
  return (
    <Row gutter={[12, 12]} style={{ position: 'relative' }}>
      <Divider />
      <Col className="gutter-row" span={12}>
        <Form.Item
          label={translate('title')}
          name={[field.name, 'title']}
          rules={[
            {
              required: false,
            },
          ]}
        >
          <Input placeholder={translate('title')} />
        </Form.Item>
      </Col>
      <Col className="gutter-row" span={12}>
        <Form.Item
          label={translate('ip4')}
          name={[field.name, 'ip4']}
          rules={[
            {
              required: false,
            },
          ]}
        >
          <Input placeholder={translate('ip4')} />
        </Form.Item>
      </Col>
      <Col className="gutter-row" span={6}>
        <Form.Item
          label={translate('x')}
          name={[field.name, 'x']}
          rules={[
            {
              required: false,
            },
          ]}
        >
          <Input type="number" placeholder={translate('x')} />
        </Form.Item>
      </Col>
      <Col className="gutter-row" span={6}>
        <Form.Item
          label={translate('y')}
          name={[field.name, 'y']}
          rules={[
            {
              required: false,
            },
          ]}
        >
          <Input type="number" placeholder={translate('y')} />
        </Form.Item>
      </Col>
      <Col className="gutter-row" span={12}>
        <Form.Item
          label={translate('type')}
          name={[field.name, 'type']}
          rules={[
            {
              required: true,
            },
          ]}
        >
          <Select>
            <Select.Option value="switch">{translate('switch')}</Select.Option>
            <Select.Option value="ups">{translate('ups')}</Select.Option>
            <Select.Option value="server">{translate('server')}</Select.Option>
            <Select.Option value="device">{translate('device')}</Select.Option>
            <Select.Option value="hub">{translate('hub')}</Select.Option>{' '}
            <Select.Option value="nvr">{translate('nvr')}</Select.Option>
          </Select>
        </Form.Item>
      </Col>
      <div style={{ position: 'absolute', right: '-20px', top: '35px' }}>
        <DeleteOutlined onClick={() => remove(field.name)} />
      </div>
    </Row>
  );
};
