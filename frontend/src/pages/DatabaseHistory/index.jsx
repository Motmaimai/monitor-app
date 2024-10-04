import React from 'react';

import useLanguage from '@/locale/useLanguage';
import CrudModule from '@/modules/CrudModule/CrudModule';
import DatabaseHistoryForm from '@/forms/DatabaseHistoryForm';
import { formatDatetime, formatSizeUnits } from '@/utils/helpers';
export default function DatabaseHistory() {
  const translate = useLanguage();
  const entity = 'database-history';
  const searchConfig = {
    displayLabels: ['name'],
    searchFields: 'name',
    outputValue: '_id',
  };

  const entityDisplayLabels = ['name'];

  const dataTableColumns = [
    {
      title: translate('created'),
      dataIndex: 'created',
      key: 'created',
      render: (text) => {
        return formatDatetime(text);
      },
    },
    {
      title: translate('date_check'),
      dataIndex: 'dateCheck',
      key: 'dateCheck',
    },
    {
      title: translate('table'),
      dataIndex: 'table',
      key: 'table',
    },
    {
      title: translate('table_before'),
      children: [
        {
          title: translate('number_row'),
          dataIndex: ['tableBefore', 'numberRow'],
          key: ['tableBefore', 'numberRow'],
          render: (text) => {
            return text.toFixed(0);
          },
        },
        {
          title: translate('total_space'),
          dataIndex: ['tableBefore', 'totalSpace'],
          key: ['tableBefore', 'totalSpace'],
          render: (text) => {
            return formatSizeUnits(text * 1024);
          },
        },
      ],
    },
    {
      title: translate('table_after'),
      children: [
        {
          title: translate('number_row'),
          dataIndex: ['tableAfter', 'numberRow'],
          key: ['tableAfter', 'numberRow'],
          render: (text) => {
            return text.toFixed(0);
          },
        },
        {
          title: translate('total_space'),
          dataIndex: ['tableAfter', 'totalSpace'],
          key: ['tableAfter', 'totalSpace'],
          render: (text) => {
            return formatSizeUnits(text * 1024);
          },
        },
      ],
    },
  ];

  const readColumns = [
    {
      title: translate('name'),
      dataIndex: 'name',
    },
  ];

  const Labels = {
    PANEL_TITLE: translate('database_history'),
    DATATABLE_TITLE: translate('database_history_list'),
    ADD_NEW_ENTITY: translate('add_new_database_history'),
    ENTITY_NAME: translate('database_history'),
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
      createForm={<DatabaseHistoryForm />}
      updateForm={<DatabaseHistoryForm isUpdateForm={true} />}
      config={config}
    />
  );
}
