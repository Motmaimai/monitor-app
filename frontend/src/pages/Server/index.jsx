import dayjs from 'dayjs';
import ServerDataTableModule from '@/modules/ServerModule/ServerDataTableModule';
import useLanguage from '@/locale/useLanguage';

export default function Server() {
  const translate = useLanguage();

  const searchConfig = {
    displayLabels: ['ip'],
    searchFields: 'ip',
  };
  const entityDisplayLabels = ['number', 'lead.company'];
  const dataTableColumns = [
    {
      title: translate('ip4'),
      dataIndex: 'ip4',
    },
    {
      title: translate('mac'),
      dataIndex: 'mac',
    },
    {
      title: translate('part'),
      dataIndex: 'part',
    },
    {
      title: translate('manufacturer'),
      dataIndex: 'manufacturer',
    },
    {
      title: translate('model'),
      dataIndex: 'model',
    },
    {
      title: translate('serial'),
      dataIndex: 'serial',
    },
    {
      title: translate('sku'),
      dataIndex: 'sku',
    },
    {
      title: translate('created'),
      dataIndex: 'created',
      render: (date) => dayjs(date).format('DD/MM/YYYY'),
    },
  ];

  const entity = 'server';
  const Labels = {
    PANEL_TITLE: translate('server'),
    DATATABLE_TITLE: translate('server_list'),
    ADD_NEW_ENTITY: translate('add_new_server'),
    ENTITY_NAME: translate('server'),
    CREATE_ENTITY: translate('save'),
    UPDATE_ENTITY: translate('update'),
  };

  const configPage = {
    entity,
    ...Labels,
  };
  const config = {
    ...configPage,
    dataTableColumns,
    searchConfig,
    entityDisplayLabels,
  };
  return <ServerDataTableModule config={config} />;
}
