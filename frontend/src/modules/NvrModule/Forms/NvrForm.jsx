import { useState, useEffect, useRef } from 'react';
import { Form, Input, Row, Col, Switch } from 'antd';

import useLanguage from '@/locale/useLanguage';
import AutoCompleteAsync from '@/components/AutoCompleteAsync';
import { useSelector } from 'react-redux';
import { selectCurrentAdmin } from '@/redux/auth/selectors';
import rolesDef from '@/utils/rolesDef';

export default function NvrForm({ current = null }) {
  return <LoadNvrForm current={current} />;
}

function LoadNvrForm({ current = null }) {
  const translate = useLanguage();
  const currentAdmin = useSelector(selectCurrentAdmin);
  const { role } = currentAdmin;
  useEffect(() => {}, []);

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
            <Input type={role == rolesDef.ADMIN ? 'text' : 'password'} />
          </Form.Item>
        </Col>
        <Col className="gutter-row" span={12}>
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
    </>
  );
}
