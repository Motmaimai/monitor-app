import useLanguage from '@/locale/useLanguage';
import UpdateServerModule from '@/modules/ServerModule/UpdateTableHistoryModule';

export default function ServerUpdate() {
  const translate = useLanguage();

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
  return <UpdateServerModule config={configPage} />;
}
