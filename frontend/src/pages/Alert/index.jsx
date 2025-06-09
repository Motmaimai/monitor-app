import React from 'react';

import useLanguage from '@/locale/useLanguage';
import CrudModule from '@/modules/CrudModule/CrudModule';
import AlertForm from '@/forms/AlertForm';
import { Switch, Tag } from 'antd';
import { monitor } from '@/redux/monitor/actions';
import { useDispatch } from 'react-redux';

export default function Alert() {
  const translate = useLanguage();
  const dispatch = useDispatch();
  const entity = 'device';
  const searchConfig = {
    displayLabels: ['ip4'],
    searchFields: 'ip4',
    outputValue: '_id',
  };

  const entityDisplayLabels = ['ip4'];

  const dataTableColumns = [
    {
      title: translate('ip4'),
      dataIndex: 'ip4',
    },
    {
      title: translate('type'),
      dataIndex: 'type',
      render: (text) => {
        return translate(text);
      },
    },
    {
      title: translate('status'),
      dataIndex: 'status',
      render: (text) => {
        return text ? (
          <Tag color="green">{translate('is_alive')}</Tag>
        ) : (
          <Tag color="red">{translate('is_dead')}</Tag>
        );
      },
    },
    {
      title: translate('is_alter'),
      dataIndex: 'isAlert',
      key: 'hide',
      render: (_, record) => {
        return (
          <Switch
            defaultChecked={record.isAlert}
            onChange={(checked) => {
              dispatch(monitor.update({ entity, id: record._id, jsonData: { isAlert: checked } }));
            }}
          />
        );
      },
    },
  ];

  const readColumns = [
    {
      title: translate('ip4'),
      dataIndex: 'ip4',
    },
  ];

  const Labels = {
    PANEL_TITLE: translate('alert'),
    DATATABLE_TITLE: translate('alert_list'),
    ADD_NEW_ENTITY: translate('add_new_device_alert'),
    ENTITY_NAME: translate('alert'),
    CREATE_ENTITY: translate('save'),
    UPDATE_ENTITY: translate('update'),
  };

  const configPage = {
    entity,
    ...Labels,
  };
  const config = {
    ...configPage,
    readColumns,
    dataTableColumns,
    searchConfig,
    entityDisplayLabels,
  };
  return (
    <CrudModule
      createForm={<AlertForm />}
      updateForm={<AlertForm isUpdateForm={true} />}
      config={config}
    />
  );
}
