import React from 'react';
import { Form, Input } from 'antd';

import useLanguage from '@/locale/useLanguage';

export default function DatabaseInfoForm() {
  const translate = useLanguage();

  return (
    <>
      <Form.Item
        name="tableName"
        label={translate('table_name')}
        rules={[
          {
            required: true,
          },
        ]}
      >
        <Input />
      </Form.Item>
    </>
  );
}
