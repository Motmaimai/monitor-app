import useLanguage from '@/locale/useLanguage';
import CreateTableHistoryModule from '@/modules/TableHistoryModule/CreateTableHistoryModule';

export default function TableHistoryCreate() {
  const translate = useLanguage();

  const entity = 'table-history';
  const Labels = {
    PANEL_TITLE: translate('table_history'),
    DATATABLE_TITLE: translate('table_history_list'),
    ADD_NEW_ENTITY: translate('add_new_table_history'),
    ENTITY_NAME: translate('table_history'),
    CREATE_ENTITY: translate('save'),
    UPDATE_ENTITY: translate('update'),
  };

  const configPage = {
    entity,
    ...Labels,
  };
  return <CreateTableHistoryModule config={configPage} />;
}
