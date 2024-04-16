import React from 'react';

import useLanguage from '@/locale/useLanguage';
import CrudModule from '@/modules/CrudModule/CrudModule';
import MapForm from '@/forms/MapForm';
import { Image, Switch } from 'antd';
import { useDispatch } from 'react-redux';
import { monitor } from '@/redux/monitor/actions';
import { generate as uniqueId } from 'shortid';
import { BASE_URL } from '@/config/serverApiConfig';

export default function Map() {
  const translate = useLanguage();
  const dispatch = useDispatch();

  const entity = 'map';
  const searchConfig = {
    displayLabels: ['title'],
    searchFields: 'title',
    outputValue: '_id',
  };

  const entityDisplayLabels = ['title'];

  const dataTableColumns = [
    {
      title: translate('photo'),
      dataIndex: 'photo',
      render: (data) => {
        return (
          <Image
            key={uniqueId()}
            style={{
              padding: '10px',
              boxSizing: 'border-box',
            }}
            width={100}
            src={`${BASE_URL}${data}`}
          />
        );
      },
    },
    {
      title: translate('title'),
      dataIndex: 'title',
    },
    {
      title: translate('key'),
      dataIndex: 'key',
    },
    {
      title: translate('is_mobile'),
      dataIndex: 'isMobile',
      key: 'hide',
      render: (_, record) => {
        return (
          <Switch
            defaultChecked={record.isMobile}
            onChange={(checked) => {
              dispatch(monitor.update({ entity, id: record._id, jsonData: { isMobile: checked } }));
            }}
          />
        );
      },
    },
  ];

  const readColumns = [
    {
      title: translate('title'),
      dataIndex: 'title',
    },
    {
      title: translate('key'),
      dataIndex: 'key',
    },
    {
      title: translate('is_mobile'),
      dataIndex: 'isMobile',
      render: (text) => {
        return <Switch defaultChecked={text} disabled />;
      },
    },
  ];

  const Labels = {
    PANEL_TITLE: translate('map'),
    DATATABLE_TITLE: translate('map_list'),
    ADD_NEW_ENTITY: translate('add_new_map'),
    ENTITY_NAME: translate('map'),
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
      createForm={<MapForm />}
      updateForm={<MapForm isUpdateForm={true} />}
      withUpload={true}
      config={config}
    />
  );
}
