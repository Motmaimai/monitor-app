import { Card, Form, Input, Select } from 'antd';

import languages from '@/locale/languages';
import useLanguage from '@/locale/useLanguage';
import { SettingOutlined } from '@ant-design/icons';

export default function GeneralSettingForm() {
  const translate = useLanguage();
  return (
    <>
    <Card size="small" title={translate('General Settings')} extra={<SettingOutlined />}>
        <Form.Item
          label={translate('Company Name')}
          name="company_name"
          rules={[
            {
              required: true,
            },
          ]}
        >
          <Input autoComplete="off" />
        </Form.Item>
        <Form.Item
          label={translate('language')}
          name="language"
          rules={[
            {
              required: true,
            },
          ]}
        >
          <Select
            showSearch
            placeholder={translate('select language')}
            optionFilterProp="children"
            filterOption={(input, option) => (option?.label ?? '').toLowerCase().includes(input.toLowerCase())}
            filterSort={(optionA, optionB) =>
              (optionA?.label ?? '').localeCompare(optionB?.label ?? '')
            }
          >
            {languages.map((language) => (
              <Select.Option
                key={language.value}
                value={language.value}
                label={language.label.toLowerCase()}
              >
                <div className="demo-option-label-item">
                  <span role="img" aria-label={language.label}>
                    {language.icon}
                  </span>
                  {language.label}
                </div>
              </Select.Option>
            ))}
          </Select>
        </Form.Item>
      </Card>
    </>
  );
}
