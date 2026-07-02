import {
  SettingOutlined,
  FileTextOutlined,
  CreditCardOutlined,
  DollarOutlined,
  FileImageOutlined,
  MailOutlined,
} from '@ant-design/icons';

import TabsContent from '@/components/TabsContent/TabsContent';

import CompanyLogoSettings from './CompanyLogoSettings';
import GeneralSettings from './GeneralSettings';
import EmailNotificationSettings from './EmailNotificationSettings';

import useLanguage from '@/locale/useLanguage';

export default function Settings() {
  const translate = useLanguage();
  const content = [
    {
      label: translate('General Settings'),
      icon: <SettingOutlined />,
      children: <GeneralSettings />,
    },
    {
      label: translate('Company Logo'),
      icon: <FileImageOutlined />,
      children: <CompanyLogoSettings />,
    },
    {
      label: translate('Email Notification'),
      icon: <MailOutlined />,
      children: <EmailNotificationSettings />,
    },
  ];

  const pageTitle = translate('Settings');

  return <TabsContent content={content} pageTitle={pageTitle} />;
}
