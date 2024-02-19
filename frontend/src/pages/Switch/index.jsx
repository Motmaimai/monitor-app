import dayjs from 'dayjs';

import SwitchDataTableModule from '@/modules/SwitchModule/SwitchDataTableModule';
import useLanguage from '@/locale/useLanguage';

export default function Switch() {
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
      title: translate('title'),
      dataIndex: 'title',
    },
    {
      title: translate('created'),
      dataIndex: 'created',
      render: (date) => dayjs(date).format('DD/MM/YYYY'),
    },
  ];

  const entity = 'switch';
  const Labels = {
    PANEL_TITLE: translate('switch'),
    DATATABLE_TITLE: translate('switch_list'),
    ADD_NEW_ENTITY: translate('add_new_switch'),
    ENTITY_NAME: translate('switch'),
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
  return <SwitchDataTableModule config={config} />;
}
