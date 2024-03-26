import useLanguage from '@/locale/useLanguage';
import ProcessServerModule from '@/modules/ServerModule/ProcessServerModule';

export default function ServerProcess() {
  const translate = useLanguage();

  const entity = 'server-process';
  const Labels = {
    PANEL_TITLE: translate('server_process'),
    DATATABLE_TITLE: translate('server_list'),
    ADD_NEW_ENTITY: translate('add_new_server'),
    ENTITY_NAME: translate('server_process'),
    CREATE_ENTITY: translate('save'),
    UPDATE_ENTITY: translate('update'),
  };

  const configPage = {
    entity,
    ...Labels,
  };
  return <ProcessServerModule config={configPage} />;
}
