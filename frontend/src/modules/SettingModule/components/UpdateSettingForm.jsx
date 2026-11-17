import { useEffect } from 'react';

import { useDispatch, useSelector } from 'react-redux';
import { settingsAction } from '@/redux/settings/actions';
import { selectSettings } from '@/redux/settings/selectors';

import { Button, Form } from 'antd';
import Loading from '@/components/Loading';
import useLanguage from '@/locale/useLanguage';

export default function UpdateSettingForm({ config, children, withUpload, uploadSettingKey }) {
  let { entity, settingsCategory } = config;
  const dispatch = useDispatch();
  const { result, isLoading } = useSelector(selectSettings);
  const translate = useLanguage();
  const [form] = Form.useForm();

  const onSubmit = (fieldsValue) => {
    if (withUpload) {
      if (fieldsValue.file?.length) {
        fieldsValue.file = fieldsValue.file[0].originFileObj;
      } else {
        form.setFields([{ name: 'file', errors: [translate('admin_select_file')] }]);
        return;
      }
      dispatch(
        settingsAction.upload({ entity, settingKey: uploadSettingKey, jsonData: fieldsValue })
      );
    } else {
      const settings = [];

      for (const [key, value] of Object.entries(fieldsValue)) {
        settings.push({ settingKey: key, settingValue: value });
      }

      dispatch(settingsAction.updateMany({ entity, jsonData: { settings } }));
    }
  };

  useEffect(() => {
    const current = result[settingsCategory];

    form.resetFields();
    form.setFieldsValue(current || {});
  }, [result, settingsCategory, form]);

  return (
    <div>
      <Loading isLoading={isLoading}>
        <Form
          form={form}
          onFinish={onSubmit}
          // onValuesChange={handleValuesChange}
          layout="vertical"
        >
          {children}
          <Form.Item className="admin-form-actions">
            <Button type="primary" htmlType="submit" loading={isLoading}>
              {translate('Save')}
            </Button>
            <Button style={{ marginInlineStart: 8 }} disabled={isLoading} onClick={() => { form.resetFields(); form.setFieldsValue(result[settingsCategory] || {}); }}>{translate('Cancel')}</Button>
          </Form.Item>
        </Form>
      </Loading>
    </div>
  );
}
