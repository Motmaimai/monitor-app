import useLanguage from '@/locale/useLanguage';
import UpdateHubModule from '@/modules/HubModule/UpdateHubModule';

export default function HubUpdate() {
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
  return <UpdateHubModule config={configPage} />;
}
