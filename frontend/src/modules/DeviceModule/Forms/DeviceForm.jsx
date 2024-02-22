import { useState, useEffect, useRef } from 'react';
import dayjs from 'dayjs';
import { Form, Input, InputNumber, Button, Select, Divider, Row, Col } from 'antd';
import { selectFinanceSettings } from '@/redux/settings/selectors';

import { useSelector } from 'react-redux';
import useLanguage from '@/locale/useLanguage';
import AutoCompleteAsync from '@/components/AutoCompleteAsync';

export default function DeviceForm({ current = null }) {
  const { last_offer_number } = useSelector(selectFinanceSettings);

  if (!last_offer_number) {
    return <></>;
  }

  return <LoadDeviceForm current={current} />;
}

function LoadDeviceForm({ current = null }) {
  const translate = useLanguage();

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
            <AutoCompleteAsync
              entity={'part'}
              displayLabels={['name']}
              searchFields={'name'}
              // onUpdateValue={autoCompleteUpdate}
            />
          </Form.Item>
        </Col>
      </Row>
    </>
  );
}
