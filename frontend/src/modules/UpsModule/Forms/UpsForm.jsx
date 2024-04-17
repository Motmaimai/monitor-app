import { useState, useEffect, useRef } from 'react';
import dayjs from 'dayjs';
import { Form, Input, InputNumber, Button, Select, Divider, Row, Col, Card } from 'antd';
import { selectFinanceSettings } from '@/redux/settings/selectors';

import { useSelector } from 'react-redux';
import useLanguage from '@/locale/useLanguage';
import MIBTree from './MIBTree';
import { PlusOutlined } from '@ant-design/icons';
import AutoCompleteAsync from '@/components/AutoCompleteAsync';

export default function UpsForm({ current = null }) {
  return <LoadUpsForm current={current} />;
}

function LoadUpsForm({ current = null }) {
  const translate = useLanguage();
  const addField = useRef(false);

  useEffect(() => {
    addField.current.click();
  }, []);
  useEffect(() => {
    if (current) {
      console.log(current);
    }
  }, [current]);

  return (
    <>
      <Row gutter={[12, 0]}>
        <Col className="gutter-row" span={12}>
          <Form.Item
            label={translate('ip4')}
            name="ip4"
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
            label={translate('title')}
            name="title"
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
            name="part"
            label={translate('part')}
            rules={[
              {
                required: true,
              },
            ]}
          >
            <AutoCompleteAsync entity={'part'} displayLabels={['name']} searchFields={'name'} />
          </Form.Item>
        </Col>
        <Col className="gutter-row" span={12}>
          <Form.Item
            label={translate('location')}
            name="location"
            rules={[
              {
                required: true,
              },
            ]}
            initialValue={1}
          >
            <Input type="number" />
          </Form.Item>
        </Col>
      </Row>
      <Row gutter={[12, 0]}>
        <Col className="gutter-row" span={8}>
          <Form.Item
            label={translate('read_community')}
            name="read_community"
            rules={[
              {
                required: true,
              },
            ]}
          >
            <Input />
          </Form.Item>
        </Col>
        <Col className="gutter-row" span={8}>
          <Form.Item
            label={translate('write_community')}
            name="write_community"
            rules={[
              {
                required: true,
              },
            ]}
          >
            <Input />
          </Form.Item>
        </Col>
        <Col className="gutter-row" span={8}>
          <Form.Item
            label={translate('version')}
            name="version"
            rules={[
              {
                required: true,
              },
            ]}
          >
            <Input />
          </Form.Item>
        </Col>
      </Row>
      <Card title="Login Option" bordered={false}>
        <Row gutter={[12, 0]}>
          <Col className="gutter-row" span={12}>
            <Form.Item
              label={translate('login_url')}
              name="login_url"
              rules={[
                {
                  required: false,
                },
              ]}
            >
              <Input />
            </Form.Item>
          </Col>
          <Col className="gutter-row" span={12}>
            <Form.Item
              label={translate('pref_language')}
              name="pref_language"
              rules={[
                {
                  required: false,
                },
              ]}
            >
              <Input />
            </Form.Item>
          </Col>
          <Col className="gutter-row" span={12}>
            <Form.Item
              label={translate('login_username')}
              name="login_username"
              rules={[
                {
                  required: false,
                },
              ]}
            >
              <Input />
            </Form.Item>
          </Col>
          <Col className="gutter-row" span={12}>
            <Form.Item
              label={translate('login_password')}
              name="login_password"
              rules={[
                {
                  required: false,
                },
              ]}
            >
              <Input />
            </Form.Item>
          </Col>
          <Col className="gutter-row" span={12}>
            <Form.Item
              label={translate('login_submit')}
              name="login_submit"
              rules={[
                {
                  required: false,
                },
              ]}
            >
              <Input />
            </Form.Item>
          </Col>
        </Row>
      </Card>
      <Card title="Config SNMP OID" bordered={false}>
        <Row gutter={[12, 0]}>
          <Col className="gutter-row" span={24}>
            <Form.List name="mib_tree" initialValue={defaultData}>
              {(fields, { add, remove }) => (
                <>
                  {fields.map((field) => (
                    <MIBTree
                      key={field.key}
                      remove={remove}
                      field={field}
                      current={current}
                    ></MIBTree>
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

const defaultData = [
  {
    oid: '1.3.6.1.2.1.1.1.0',
    type: 'string',
    description: 'System Description',
    config: [],
    width: 12,
    order: 1,
  },
  {
    oid: '1.3.6.1.2.1.1.3.0',
    type: 'timetick',
    description: 'System Up Time',
    config: [],
    width: 12,
    order: 2,
  },
];
