import dayjs from 'dayjs';

import UpsDataTableModule from '@/modules/UpsModule/UpsDataTableModule';
import useLanguage from '@/locale/useLanguage';
import { EditOutlined } from '@ant-design/icons';

export default function Ups() {
  const translate = useLanguage();

  const searchConfig = {
    displayLabels: ['ip'],
    searchFields: 'ip',
  };
  const entityDisplayLabels = ['number', 'lead.company'];
  const dataTableColumns = [
    {
      title: translate('ip'),
      dataIndex: 'ip',
    },
    {
      title: translate('part'),
      dataIndex: 'part',
    },
    {
      title: translate('created'),
      dataIndex: 'created',
      render: (date) => dayjs(date).format('DD/MM/YYYY'),
    },
  ];

  const entity = 'ups';
  const Labels = {
    PANEL_TITLE: translate('ups'),
    DATATABLE_TITLE: translate('ups_list'),
    ADD_NEW_ENTITY: translate('add_new_ups'),
    ENTITY_NAME: translate('ups'),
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
  const extra = [
    {
      label: translate('event-log'),
      key: 'event-log',
      icon: <EditOutlined />,
    },
  ];
  return <UpsDataTableModule config={config} extra={extra} />;
}
