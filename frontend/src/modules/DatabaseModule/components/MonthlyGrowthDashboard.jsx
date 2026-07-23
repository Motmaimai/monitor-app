import useLanguage from "@/locale/useLanguage";
import { request } from "@/request";
import { formatSizeUnits } from "@/utils/helpers";
import { Card, Col, Row, Skeleton, Typography } from "antd";
import { useEffect, useState } from "react";
const { Title } = Typography;

export function MonthlyGrowthDashboard() {
  const translate = useLanguage();
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);

  const fetchMonthlyData = () => {
    setLoading(true);
    // Gọi endpoint API bạn vừa tạo ở backend
    request.get({ entity: 'table-history/top-table-change-monthly' }).then((response) => {
      if (response.success) {
        setData(response.result);
      }
    }).finally(() => {
      setLoading(false);
    });
  };

  useEffect(() => {
    fetchMonthlyData();
  }, []);

  return (
    <div className="p-6 space-y-6">
      <Title level={3}>{translate('monthly_growth_calendar')}</Title>
      {loading ? (
        <Row gutter={[16, 16]}>
          {[...Array(4)].map((_, i) => (
            <Col xs={24} sm={12} md={8} lg={6} key={i}>
              <Card size="small">
                <Skeleton active paragraph={{ rows: 4 }} />
              </Card>
            </Col>
          ))}
        </Row>
      ) : (
        /* Hiển thị dữ liệu thực tế khi loading hoàn tất */
        <Row gutter={[16, 16]}>
          {data.map((monthData, index) => (
            <Col xs={24} sm={12} md={8} lg={4} key={index}>
              <Card 
                title={monthData.period} 
                size="small" 
                className="monthly-card"
              >
                <ul style={{ paddingLeft: '20px', margin: 0 }}>
                  {monthData.top10.map((table, i) => (
                    <li key={i} style={{ fontSize: '12px', marginBottom: '4px' }}>
                      <strong>{table.name}</strong>: {formatSizeUnits(table.growBytes * 1024)}
                    </li>
                  ))}
                </ul>
              </Card>
            </Col>
          ))}
        </Row>
      )}
    </div>
  );
}