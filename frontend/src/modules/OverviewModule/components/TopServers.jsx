import { useEffect, useMemo, useState } from 'react';
import { Card, Progress, Segmented, Table, Tag, Typography, theme } from 'antd';
import { useNavigate } from 'react-router-dom';
import useLanguage from '@/locale/useLanguage';
import useCanAccess from '@/hooks/useCanAccess';
import { request } from '@/request';
import { useMonitorContext } from '@/context/monitor';
import { healthIssues, memPercent } from '@/utils/serverHealth';
import { detailPath } from '@/components/infra';

const { Text } = Typography;

export function Meter({ value }) {
  const { token } = theme.useToken();
  const v = Number(value) || 0;
  const color = v >= 90 ? token.colorError : v >= 75 ? token.colorWarning : token.colorPrimary;
  return (
    <div className="infra-meter">
      <Progress percent={Math.round(v)} showInfo={false} size="small" strokeColor={color} />
      <span>{v.toFixed(0)}%</span>
    </div>
  );
}

/** Top server theo CPU/RAM từ bản ghi tài nguyên mới nhất (server/processAll). */
export default function TopServers() {
  const translate = useLanguage();
  const navigate = useNavigate();
  const can = useCanAccess();
  const { state } = useMonitorContext();
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [by, setBy] = useState('cpu');

  useEffect(() => {
    let alive = true;
    const load = () =>
      request.get({ entity: 'server/processAll' }).then((res) => {
        if (!alive) return;
        if (res?.success && Array.isArray(res.result)) setRows(res.result);
        setLoading(false);
      });
    load();
    // Snapshot tài nguyên chỉ cập nhật 1 giờ/lần, làm mới 5 phút/lần là đủ.
    const id = state.isAuto ? setInterval(load, 5 * 60 * 1000) : null;
    return () => {
      alive = false;
      if (id) clearInterval(id);
    };
  }, [state.isAuto]);

  const sorted = useMemo(
    () =>
      [...rows]
        .filter((r) => r.process)
        .sort((a, b) =>
          by === 'cpu'
            ? (b.process.cpu?.currentLoad || 0) - (a.process.cpu?.currentLoad || 0)
            : memPercent(b.process) - memPercent(a.process)
        )
        .slice(0, 8),
    [rows, by]
  );

  const columns = [
    {
      title: translate('server'),
      dataIndex: 'title',
      render: (t, r) => {
        const issues = healthIssues(r.process).filter((i) => i.key !== 'cpu' && i.key !== 'mem');
        return (
          <div style={{ minWidth: 0 }}>
            <Text strong className="infra-ellipsis" style={{ display: 'block' }}>
              {t || r.ip4}
            </Text>
            <Text type="secondary" style={{ fontSize: 12 }}>
              {r.ip4}
            </Text>
            {issues.slice(0, 2).map((i) => (
              <Tag key={i.key} color={i.level === 'error' ? 'red' : 'orange'} style={{ marginLeft: 6, fontSize: 11 }}>
                {i.label}
              </Tag>
            ))}
          </div>
        );
      },
    },
    { title: 'CPU', width: 130, render: (_, r) => <Meter value={r.process.cpu?.currentLoad} /> },
    { title: 'RAM', width: 130, render: (_, r) => <Meter value={memPercent(r.process)} /> },
  ];

  return (
    <Card
      size="small"
      className="infra-section"
      title={translate('top_servers')}
      extra={
        <Segmented
          size="small"
          value={by}
          onChange={setBy}
          options={[
            { value: 'cpu', label: 'CPU' },
            { value: 'ram', label: 'RAM' },
          ]}
        />
      }
    >
      <Table
        className="infra-table"
        size="small"
        rowKey="_id"
        loading={loading}
        columns={columns}
        dataSource={sorted}
        pagination={false}
        onRow={(r) => {
          const path = detailPath('server', r.ip4);
          return can(path) ? { onClick: () => navigate(path), style: { cursor: 'pointer' } } : {};
        }}
      />
    </Card>
  );
}
