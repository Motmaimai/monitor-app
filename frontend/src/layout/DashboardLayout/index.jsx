import React from 'react';
import { Layout } from 'antd';

const { Content } = Layout;

export default function DashboardLayout({ children }) {
  return (
    <Content
      className="whiteBox shadow layoutPadding"
      style={{
        width: '100%',
        maxWidth: '100%',
        flex: 'none',
        marginTop: '10px',
      }}
    >
      {children}
    </Content>
  );
}
