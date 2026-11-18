import {
  SettingOutlined,
  FileImageOutlined,
  MailOutlined,
} from '@ant-design/icons';

import TabsContent from '@/components/TabsContent/TabsContent';

import CompanyLogoSettings from './CompanyLogoSettings';
import GeneralSettings from './GeneralSettings';
import EmailNotificationSettings from './EmailNotificationSettings';

import useLanguage from '@/locale/useLanguage';
import { useSearchParams } from 'react-router-dom';

export default function Settings() {
  const translate = useLanguage();
  const [params, setParams] = useSearchParams();
  const content = [
    {
      key: 'general', label: translate('General Settings'),
      icon: <SettingOutlined />,
      children: <GeneralSettings />,
    },
    {
      key: 'logo', label: translate('Company Logo'),
      icon: <FileImageOutlined />,
      children: <CompanyLogoSettings />,
    },
    {
      key: 'email', label: translate('Email Notification'),
      icon: <MailOutlined />,
      children: <EmailNotificationSettings />,
    },
  ];

  const pageTitle = translate('Settings');

  return <TabsContent content={content} pageTitle={pageTitle} activeKey={['general', 'logo', 'email'].includes(params.get('tab')) ? params.get('tab') : 'general'} onChange={tab => setParams({ tab })} />;
}
