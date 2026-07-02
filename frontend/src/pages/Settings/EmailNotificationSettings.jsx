import useLanguage from '@/locale/useLanguage';

import EmailNotificationSettingsModule from '@/modules/SettingModule/EmailNotificationSettingsModule';

export default function EmailNotificationSettings() {
  const translate = useLanguage();

  const entity = 'setting';

  const Labels = {
    SETTINGS_TITLE: translate('Email Settings'),
  };

  const configPage = {
    entity,
    settingsCategory: 'email_settings',
    ...Labels,
  };

  return <EmailNotificationSettingsModule config={configPage} />;
}
