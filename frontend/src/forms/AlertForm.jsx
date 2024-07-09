import React from 'react';
import { Form, Input, Select } from 'antd';

import useLanguage from '@/locale/useLanguage';

export default function AlertForm() {
  const translate = useLanguage();

  return (
    <>
      <Form.Item
        name="ip4"
        label={translate('ip4')}
        rules={[
          {
            required: true,
          },
        ]}
      >
        <Input />
      </Form.Item>
      <Form.Item
        label={translate('type')}
        name="type"
        rules={[
          {
            required: true,
          },
        ]}
      >
        <Select>
          <Select.Option value="ups">{translate('ups')}</Select.Option>
          <Select.Option value="switch">{translate('switch')}</Select.Option>
          <Select.Option value="server">{translate('server')}</Select.Option>
          <Select.Option value="device">{translate('device')}</Select.Option>
          <Select.Option value="hub">{translate('hub')}</Select.Option>
          <Select.Option value="nvr">{translate('nvr')}</Select.Option>
        </Select>
      </Form.Item>
    </>
  );
}
