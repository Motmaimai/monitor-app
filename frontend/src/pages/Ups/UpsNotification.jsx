import useLanguage from '@/locale/useLanguage';
import NotificationUpsModule from '@/modules/UpsModule/NotificationUpsModule';

export default function UpsNotification() {
  const translate = useLanguage();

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
  return <NotificationUpsModule config={configPage} />;
}
