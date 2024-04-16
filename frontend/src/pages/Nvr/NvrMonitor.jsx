import useLanguage from '@/locale/useLanguage';
import MonitorNvrModule from '@/modules/NvrModule/MonitorNvrModule';

export default function NvrMonitor() {
  const translate = useLanguage();

  const entity = 'nvr';
  const Labels = {
    PANEL_TITLE: translate('nvr'),
    DATATABLE_TITLE: translate('nvr_list'),
    ADD_NEW_ENTITY: translate('add_new_nvr'),
    ENTITY_NAME: translate('nvr'),
    CREATE_ENTITY: translate('save'),
    UPDATE_ENTITY: translate('update'),
  };

  const configPage = {
    entity,
    ...Labels,
  };
  return <MonitorNvrModule config={configPage} />;
}
