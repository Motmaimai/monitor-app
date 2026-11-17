import { useEffect, useRef } from 'react';

import { useDispatch, useSelector } from 'react-redux';
import { crud } from '@/redux/crud/actions';
import { useCrudContext } from '@/context/crud';
import { selectCreatedItem } from '@/redux/crud/selectors';

import useLanguage from '@/locale/useLanguage';

import { Button, Form } from 'antd';
import Loading from '@/components/Loading';

export default function CreateForm({ config, formElements, withUpload = false }) {
  let { entity } = config;
  const dispatch = useDispatch();
  const { isLoading, isSuccess } = useSelector(selectCreatedItem);
  const { crudContextAction } = useCrudContext();
  const { panel } = crudContextAction;
  const actions = useRef(crudContextAction);
  actions.current = crudContextAction;
  const [form] = Form.useForm();
  const translate = useLanguage();
  const onSubmit = (fieldsValue) => {
    // Manually trim values before submission

    if (fieldsValue.file?.length && withUpload) {
      fieldsValue.file = fieldsValue.file[0].originFileObj;
    }

    const trimmedValues = Object.keys(fieldsValue).reduce((acc, key) => {
      acc[key] = typeof fieldsValue[key] === 'string' ? fieldsValue[key].trim() : fieldsValue[key];
      return acc;
    }, {});

    dispatch(crud.create({ entity, jsonData: trimmedValues, withUpload }));
  };

  useEffect(() => {
    if (isSuccess) {
      actions.current.readBox.open();
      actions.current.collapsedBox.open();
      actions.current.panel.open();
      form.resetFields();
      dispatch(crud.resetAction({ actionType: 'create' }));
      dispatch(crud.list({ entity }));
    }
  }, [isSuccess, dispatch, entity, form]);

  return (
    <Loading isLoading={isLoading}>
      <Form form={form} layout="vertical" onFinish={onSubmit}>
        {formElements}
        <Form.Item className="admin-form-actions">
          <Button type="primary" htmlType="submit" loading={isLoading}>
            {translate('Submit')}
          </Button>
          <Button style={{ marginInlineStart: 8 }} disabled={isLoading} onClick={() => panel.close()}>{translate('cancel')}</Button>
        </Form.Item>
      </Form>
    </Loading>
  );
}
