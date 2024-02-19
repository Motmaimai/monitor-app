import useLanguage from '@/locale/useLanguage';
import UpdateSwitchModule from '@/modules/SwitchModule/UpdateSwitchModule';

export default function SwitchUpdate() {
  const translate = useLanguage();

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
  return <UpdateSwitchModule config={configPage} />;
}
