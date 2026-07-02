import SetingsSection from '../components/SetingsSection';
import UpdateSettingModule from '../components/UpdateSettingModule';
import AppSettingForm from './forms/AppSettingForm';

import useLanguage from '@/locale/useLanguage';

export default function EmailNotificationSettingsModule({ config }) {
  const translate = useLanguage();
  return (
    <UpdateSettingModule config={config}>
      <SetingsSection
        title={translate('Email Notification')}
        description={translate('Update email notification settings')}
      >
        <AppSettingForm />
      </SetingsSection>
    </UpdateSettingModule>
  );
}
