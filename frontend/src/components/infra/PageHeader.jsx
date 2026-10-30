import { Space, Typography } from 'antd';

const { Title, Text } = Typography;

/** Tiêu đề trang thống nhất: tiêu đề, mô tả ngắn, khu vực nút thao tác. */
export default function PageHeader({ title, subtitle, icon, extra, children }) {
  return (
    <div className="infra-page-header">
      <div className="infra-page-header-main">
        <div style={{ minWidth: 0 }}>
          <Title level={4} style={{ margin: 0, display: 'flex', alignItems: 'center', gap: 8 }}>
            {icon}
            <span className="infra-ellipsis">{title}</span>
          </Title>
          {subtitle && (
            <Text type="secondary" style={{ fontSize: 13 }}>
              {subtitle}
            </Text>
          )}
        </div>
        {extra && (
          <Space wrap size={8} className="infra-page-header-extra">
            {extra}
          </Space>
        )}
      </div>
      {children}
    </div>
  );
}
