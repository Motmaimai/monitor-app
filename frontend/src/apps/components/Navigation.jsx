import { Link } from 'react-router-dom';
import { Avatar, Dropdown, Typography } from 'antd';
import { LogoutOutlined, UserOutlined } from '@ant-design/icons';
import { useSelector } from 'react-redux';
import useLanguage from '@/locale/useLanguage';
import { selectCurrentAdmin } from '@/redux/auth/selectors';
import { FILE_BASE_URL } from '@/config/serverApiConfig';

const { Text } = Typography;

// Menu tài khoản ở header. Các mục chức năng đã chuyển sang Sidebar (apps/navigation.jsx).
export default function Navigation() {
  const translate = useLanguage();
  const currentAdmin = useSelector(selectCurrentAdmin);

  const items = [
    {
      key: 'account',
      disabled: true,
      label: (
        <div style={{ lineHeight: 1.3 }}>
          <Text strong>{currentAdmin?.name}</Text>
          <br />
          <Text type="secondary" style={{ fontSize: 12 }}>
            {currentAdmin?.email} · {currentAdmin?.role}
          </Text>
        </div>
      ),
    },
    { type: 'divider' },
    { icon: <UserOutlined />, key: 'profile', label: <Link to={'/profile'}>{translate('profile')}</Link> },
    { icon: <LogoutOutlined />, key: 'logout', label: <Link to={'/logout'}>{translate('logout')}</Link> },
  ];

  return (
    <Dropdown menu={{ items }} trigger={['click']} placement="bottomRight">
      <button type="button" className="infra-account" aria-label={translate('profile')}>
        <Avatar
          size={28}
          src={currentAdmin?.photo ? FILE_BASE_URL + currentAdmin?.photo : undefined}
          style={{ background: '#2f6fec', flex: 'none' }}
        >
          {currentAdmin?.name?.charAt(0)?.toUpperCase()}
        </Avatar>
        <span className="infra-account-name">{currentAdmin?.name}</span>
      </button>
    </Dropdown>
  );
}
