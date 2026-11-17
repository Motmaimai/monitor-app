import { useParams, Link } from 'react-router-dom';
import { Typography } from 'antd';
import { DashboardLayout } from '@/layout';
import { DatabaseDetail } from '@/modules/DatabaseModule/components/DatabaseDetail';
import '@/modules/DatabaseModule/database.css';

export default function TableHistoryDetail() {
  const { tableName } = useParams();
  return <DashboardLayout><div className="database-detail-page">
    <Link to="/database">← Danh sách bảng</Link>
    <Typography.Title level={4}>Chi tiết dữ liệu Database</Typography.Title>
    <DatabaseDetail key={tableName} name={tableName} />
  </div></DashboardLayout>;
}
