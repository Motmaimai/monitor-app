import { useState, useEffect, useRef } from 'react';
import { Form, Input, InputNumber, Row, Col, Select, Button } from 'antd';

import { DeleteOutlined, PlusOutlined } from '@ant-design/icons';
import { useMoney } from '@/settings';
import calculate from '@/utils/calculate';
import useLanguage from '@/locale/useLanguage';
import snmpType from '@/utils/snmpType';
import colSpan from '@/utils/colSpan';

const { TextArea } = Input;

export default function MIBTree({ field, remove, current = null }) {
  const translate = useLanguage();
  const addField = useRef(false);
  const [isConfig, setIsConfig] = useState(false);

  const handleChange = (value) => {
    switch (value) {
      case 'table':
        setIsConfig(true);
        break;
      default:
        setIsConfig(false);
        break;
    }
  };

  useEffect(() => {}, [current]);

  return (
    <Row gutter={[12, 12]} style={{ position: 'relative' }}>
      <Col className="gutter-row" span={7}>
        <Form.Item
          label={translate('oid')}
          name={[field.name, 'oid']}
          rules={[
            {
              required: false,
            },
          ]}
        >
          <Input placeholder="OID" />
        </Form.Item>
      </Col>
      <Col className="gutter-row" span={10}>
        <Form.Item
          label={translate('description')}
          name={[field.name, 'description']}
          rules={[
            {
              required: false,
            },
          ]}
        >
          <Input placeholder="description Name" />
        </Form.Item>
      </Col>
      <Col className="gutter-row" span={3}>
        <Form.Item
          label={translate('type')}
          name={[field.name, 'type']}
          rules={[
            {
              required: false,
            },
          ]}
          initialValue={'string'}
        >
          <Select onChange={handleChange} options={snmpType}></Select>
        </Form.Item>
      </Col>
      <Col className="gutter-row" span={2}>
        <Form.Item
          label={translate('width')}
          name={[field.name, 'width']}
          rules={[
            {
              required: false,
            },
          ]}
          initialValue={1}
        >
          <Select options={colSpan}></Select>
        </Form.Item>
      </Col>
      <Col className="gutter-row" span={2}>
        <Form.Item label={translate('order')} name={[field.name, 'order']}>
          <Input placeholder="Order ..." type="number" />
        </Form.Item>
      </Col>
      <Col className="gutter-row" span={24}>
        {(() => {
          if (isConfig) {
            return (
              <Form.List name={[field.name, 'config']}>
                {(fields, { add, remove }) => (
                  <>
                    {fields.map((field) => (
                      <ConfigInput
                        key={field.key}
                        remove={remove}
                        field={field}
                        current={current}
                      ></ConfigInput>
                    ))}
                    <Form.Item>
                      <Button
                        type="dashed"
                        onClick={() => add()}
                        block
                        icon={<PlusOutlined />}
                        ref={addField}
                      >
                        {translate('add_field')}
                      </Button>
                    </Form.Item>
                  </>
                )}
              </Form.List>
            );
          }
          return isConfig;
        })()}
      </Col>

      <div style={{ position: 'absolute', right: '-20px', top: '35px' }}>
        <DeleteOutlined onClick={() => remove(field.name)} />
      </div>
    </Row>
  );
}

function ConfigInput({ field, remove, current = null }) {
  const translate = useLanguage();

  useEffect(() => {}, [current]);

  return (
    <Row gutter={[12, 12]} style={{ position: 'relative' }}>
      <Col className="gutter-row" span={6}>
        <Form.Item label={translate('title')} name={[field.name, 'title']}>
          <Input placeholder="Title ..." />
        </Form.Item>
      </Col>
      <Col className="gutter-row" span={6}>
        <Form.Item label={translate('dataIndex')} name={[field.name, 'dataIndex']}>
          <Input placeholder="Data Index ..." />
        </Form.Item>
      </Col>
      <Col className="gutter-row" span={6}>
        <Form.Item label={translate('key')} name={[field.name, 'key']}>
          <Input placeholder="Key ..." />
        </Form.Item>
      </Col>
      <Col className="gutter-row" span={6}>
        <Form.Item label={translate('render')} name={[field.name, 'render']}>
          <TextArea rows={4} placeholder="Config ..." />
        </Form.Item>
      </Col>
      <div style={{ position: 'absolute', right: '-20px', top: '35px' }}>
        <DeleteOutlined onClick={() => remove(field.name)} />
      </div>
    </Row>
  );
}
