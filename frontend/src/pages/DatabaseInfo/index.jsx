import React from 'react';

import useLanguage from '@/locale/useLanguage';
import { formatDatetime, formatSizeUnits } from '@/utils/helpers';
import DatabaseInfoDataTableModule from '@/modules/DatabaseInfoModule/DatabaseInfoDataTableModule';
import { HistoryOutlined } from '@ant-design/icons';
export default function DatabaseInfo() {
  const translate = useLanguage();
  const entity = 'database-info';
  const searchConfig = {
    displayLabels: ['tableName'],
    searchFields: 'tableName',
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
      title: translate('table_name'),
      dataIndex: 'tableName',
      key: 'tableName',
    },
    {
      title: translate('numberRow'),
      dataIndex: 'numberRow',
      key: 'numberRow',
    },
    {
      title: translate('totalSpace'),
      dataIndex: 'totalSpace',
      key: 'totalSpace',
      render: (text) => {
        return formatSizeUnits(text * 1024);
      },
    },
    {
      title: translate('usedSpace'),
      dataIndex: 'usedSpace',
      key: 'usedSpace',
      render: (text) => {
        return formatSizeUnits(text * 1024);
      },
    },
  ];

  const readColumns = [
    {
      title: translate('name'),
      dataIndex: 'name',
    },
  ];

  const Labels = {
    PANEL_TITLE: translate('database_info'),
    DATATABLE_TITLE: translate('database_info_list'),
    ADD_NEW_ENTITY: translate('add_new_database_info'),
    ENTITY_NAME: translate('database_info'),
    CREATE_ENTITY: translate('save'),
    UPDATE_ENTITY: translate('update'),
  };
  const headerAction = [];
  const configPage = {
    create : false,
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

  const extra = [
    {
      label: translate('history'),
      key: 'table-name',
      icon: <HistoryOutlined />,
    },
  ];

  return <DatabaseInfoDataTableModule config={config} extra={extra} headerAction={headerAction} />;
}
