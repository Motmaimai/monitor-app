import React from 'react';

import useLanguage from '@/locale/useLanguage';
import CrudModule from '@/modules/CrudModule/CrudModule';
import MapForm from '@/forms/MapForm';
export default function Map() {
  const translate = useLanguage();
  const entity = 'map';
  const searchConfig = {
    displayLabels: ['title'],
    searchFields: 'title',
    outputValue: '_id',
  };

  const entityDisplayLabels = ['title'];

  const dataTableColumns = [
    {
      title: translate('title'),
      dataIndex: 'title',
    },
  ];

  const readColumns = [
    {
      title: translate('title'),
      dataIndex: 'title',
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
