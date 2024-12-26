import { useState, useEffect, useRef } from 'react';
import { Form, Input, Row, Col } from 'antd';

import useLanguage from '@/locale/useLanguage';

export default function DatabaseInfoSearchForm() {
  const translate = useLanguage();

  return (
    <>
      <Row gutter={[12, 0]}>
        <Col className="gutter-row" span={12}>
          <Form.Item
            label={translate('table_name')}
            name="tableName"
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
    </>
  );
}
