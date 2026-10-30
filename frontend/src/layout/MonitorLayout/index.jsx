import { Layout } from 'antd';

const { Content } = Layout;

// Không tạo MonitorContextProvider riêng nữa: trước đây provider lồng khiến các trang chi tiết
// thiết bị có theme/auto-refresh/modal tách biệt với phần còn lại của ứng dụng.
export default function MonitorLayout({ children }) {
  return <Content className="whiteBox shadow layoutPadding infra-page">{children}</Content>;
}
