import useLanguage from '@/locale/useLanguage';
import CreateServerModule from '@/modules/ServerModule/CreateServerModule';

export default function ServerCreate() {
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
  return <CreateServerModule config={configPage} />;
}
