import { useState, useEffect, useRef } from 'react';
import { Form, Input, InputNumber, Button, Select, Divider, Row, Col, Card, Switch } from 'antd';
import useLanguage from '@/locale/useLanguage';
import MIBTree from './MIBTree';
import { PlusOutlined } from '@ant-design/icons';
import AutoCompleteAsync from '@/components/AutoCompleteAsync';

export default function SwitchForm({ current = null }) {
  return <LoadSwitchForm current={current} />;
}

function LoadSwitchForm({ current = null }) {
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
      <Card title={translate('switch_information')} bordered={false}>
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
              label={translate('location')}
              name="location"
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
        </Row>

        <Row gutter={[12, 0]}>
          <Col className="gutter-row" span={6}>
            <Form.Item label={translate('read_community')} name="read_community">
              <Input />
            </Form.Item>
          </Col>
          <Col className="gutter-row" span={6}>
            <Form.Item label={translate('write_community')} name="write_community">
              <Input />
            </Form.Item>
          </Col>
          <Col className="gutter-row" span={6}>
            <Form.Item label={translate('version')} name="version">
              <Input />
            </Form.Item>
          </Col>
          <Col className="gutter-row" span={6}>
            <Form.Item
              label={translate('is_report')}
              name="isReport"
              rules={[
                {
                  required: true,
                },
              ]}
              initialValue={true}
            >
              <Switch
                checkedChildren="Show Report"
                unCheckedChildren="Not Show Report"
                defaultChecked
              />
            </Form.Item>
          </Col>
        </Row>
      </Card>

      <Card title={translate('config_snmp_oid')} bordered={false}>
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
