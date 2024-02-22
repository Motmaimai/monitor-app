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
  const { last_offer_number } = useSelector(selectFinanceSettings);

  if (!last_offer_number) {
    return <></>;
  }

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
                  required: true,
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
                  required: true,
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
                  required: true,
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
                  required: true,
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
                  required: true,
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
  {
    oid: '1.3.6.1.2.1.4.22',
    type: 'table',
    description:
      'The IP Address Translation table used for mapping from IP addresses to physical addresses.',
    config: [
      {
        dataIndex: '1',
        key: '1',
        title: 'Ip Net Index',
      },
      {
        dataIndex: '2',
        key: '2',
        title: 'Io Net Media Phy Address (MAC)',
      },
      {
        title: 'IP Address',
        dataIndex: '3',
        key: '3',
      },
      {
        title: 'Status',
        dataIndex: '4',
        key: '4',
        render: '',
      },
    ],
    width: 24,
    order: 7,
  },
  {
    oid: '1.3.6.1.2.1.2.2',
    type: 'table',
    description:
      'A list of interface entries.  The number of entries is given by the value of ifNumber.',
    config: [
      {
        title: 'Index',
        dataIndex: '1',
        key: '1',
      },
      {
        title: 'IF Desc',
        dataIndex: '2',
        key: '2',
      },
      {
        title: 'IF Type ',
        dataIndex: '3',
        key: '3',
      },
      {
        title: 'IF Mtu',
        dataIndex: '4',
        key: '4',
      },
      {
        title: 'IF Speed',
        dataIndex: '5',
        key: '5',
      },
      {
        title: 'if PhysAddress',
        dataIndex: '6',
        key: '6',
      },
      {
        title: ' ifAdminStatus',
        dataIndex: '7',
        key: '7',
      },
      {
        title: ' ifOperStatus',
        dataIndex: '8',
        key: '8',
      },
      {
        title: ' ifLastChange',
        dataIndex: '9',
        key: '9',
      },
      {
        title: ' ifInOctets',
        dataIndex: '10',
        key: '10',
      },
      {
        title: ' ifInUcastPkts',
        dataIndex: '11',
        key: '11',
      },
      {
        title: ' ifInNUcastPkts',
        dataIndex: '12',
        key: '12',
      },
      {
        title: ' ifInDiscards',
        dataIndex: '13',
        key: '13',
      },
      {
        title: ' ifInErrors',
        dataIndex: '14',
        key: '14',
      },
      {
        title: ' ifInUnknownProtos',
        dataIndex: '15',
        key: '15',
      },
      {
        title: ' ifOutOctets',
        dataIndex: '16',
        key: '16',
      },
      {
        title: ' ifOutUcastPkts',
        dataIndex: '17',
        key: '17',
      },
      {
        title: ' ifOutNUcastPkts',
        dataIndex: '18',
        key: '18',
      },
      {
        title: ' ifOutDiscards',
        dataIndex: '19',
        key: '19',
      },
      {
        title: ' ifOutErrors',
        dataIndex: '20',
        key: '20',
      },
      {
        title: ' ifOutQLen',
        dataIndex: '21',
        key: '21',
      },
      {
        title: ' ifSpecific',
        dataIndex: '22',
        key: '22',
      },
    ],
    width: 24,
    order: 6,
  },
  {
    oid: '1.3.6.1.4.1.9.2.1.58.0',
    type: 'string',
    description: 'CPU',
    config: [],
    width: 4,
    order: 3,
  },
  {
    oid: '1.3.6.1.4.1.9.9.48.1.1.1.6.1',
    type: 'memory',
    description: 'Memory Free',
    config: [],
    width: 4,
    order: 4,
  },
  {
    oid: '1.3.6.1.4.1.9.9.48.1.1.1.5.1',
    type: 'memory',
    description: 'Memorey Used',
    config: [],
    width: 4,
    order: 5,
  },
];
