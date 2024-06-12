import { ProfileContextProvider } from '@/context/profileContext';
import React from 'react';

import { Layout } from 'antd';

const { Content } = Layout;

const ProfileLayout = ({ children }) => {
  return (
    <ProfileContextProvider>
      <Content
        style={{
          margin: '30px auto',
          width: '100%',
          maxWidth: '100%',
          flex: 'none',
        }}
      >
        {children}
      </Content>
    </ProfileContextProvider>
  );
};

export default ProfileLayout;
