import useLanguage from '@/locale/useLanguage';
import MonitorHubModule from '@/modules/HubModule/MonitorHubModule';

export default function HubMonitor() {
  const translate = useLanguage();

  const entity = 'hub';
  const Labels = {
    PANEL_TITLE: translate('hub'),
    DATATABLE_TITLE: translate('hub_list'),
    ADD_NEW_ENTITY: translate('add_new_hub'),
    ENTITY_NAME: translate('hub'),
    CREATE_ENTITY: translate('save'),
    UPDATE_ENTITY: translate('update'),
  };

  const configPage = {
    entity,
    ...Labels,
  };
  return <MonitorHubModule config={configPage} />;
}
