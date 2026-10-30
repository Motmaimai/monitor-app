import { useEffect, useMemo, useState } from 'react';
import { Card, Table, Tag, Tooltip, Typography } from 'antd';
import { InfoCircleOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import useLanguage from '@/locale/useLanguage';
import useCanAccess from '@/hooks/useCanAccess';
import { request } from '@/request';
import { diskPercent, isLocalDisk } from '@/utils/serverHealth';
import { Meter } from '@/modules/OverviewModule/components/TopServers';
import { detailPath } from '@/components/infra';
import { fmtBytes, fmtDelta } from '../format';

const { Text } = Typography;

/**
 * Ổ đĩa server: dung lượng còn trống, mức tăng hôm nay và ước tính số ngày đến khi đầy.
 * Nguồn: server/processAll (snapshot mới nhất) + server-process/change-disk-today (tăng trong ngày).
 */
export default function ServerDiskRunway() {
  const translate = useLanguage();
  const navigate = useNavigate();
  const can = useCanAccess();
  const [servers, setServers] = useState([]);
  const [growth, setGrowth] = useState({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([request.get({ entity: 'server/processAll' }), request.get({ entity: 'server-process/change-disk-today' })]).then(
      ([p, g]) => {
        if (p?.success && Array.isArray(p.result)) setServers(p.result);
        if (g?.success && Array.isArray(g.result)) {
          const m = {};
          g.result.forEach((r) => {
            m[r.ip] = r.growBytes;
          });
          setGrowth(m);
        }
        setLoading(false);
      }
    );
  }, []);

  const rows = useMemo(
    () =>
      servers
        .map((s) => {
          const disks = (s.process?.disk || []).filter(isLocalDisk);
          if (!disks.length) return null;
          const worst = disks.reduce((w, d) => (diskPercent(d) > diskPercent(w) ? d : w));
          const free = worst._available || 0;
          const g = growth[s.ip4];
          // API chỉ có mức tăng gộp mọi ổ: giả định toàn bộ dồn vào ổ đầy nhất (ước tính thận trọng)
          const days = g > 0 ? free / g : null;
          return { key: s._id, ip4: s.ip4, title: s.title, worst, free, growth: g, days };
        })
        .filter(Boolean)
        .sort((a, b) => Math.min(a.days ?? Infinity, 9999) - Math.min(b.days ?? Infinity, 9999) || diskPercent(b.worst) - diskPercent(a.worst))
        .slice(0, 10),
    [servers, growth]
  );

  const runwayTag = (d) => {
    if (d == null) return <Text type="secondary">—</Text>;
    const color = d < 30 ? 'red' : d < 90 ? 'orange' : 'green';
    return <Tag color={color}>{d > 999 ? '> 999' : Math.floor(d)} {translate('days_lower')}</Tag>;
  };

  return (
    <Card size="small" className="infra-section" title={translate('server_disk_runway')}>
      <Table
        className="infra-table"
        size="small"
        loading={loading}
        pagination={false}
        dataSource={rows}
        onRow={(r) => {
          const path = detailPath('server', r.ip4);
          return can(path) ? { onClick: () => navigate(path), style: { cursor: 'pointer' } } : {};
        }}
        columns={[
          {
            title: translate('server'),
            render: (_, r) => (
              <span>
                <Text strong>{r.title || r.ip4}</Text>
                <br />
                <Text type="secondary" style={{ fontSize: 12 }}>
                  {r.worst._mounted} {translate('free')} {fmtBytes(r.free)}
                </Text>
              </span>
            ),
          },
          {
            title: translate('fullest_disk'),
            width: 150,
            render: (_, r) => (
              <span style={{ display: 'inline-flex', gap: 6, alignItems: 'center' }}>
                <Text type="secondary">{r.worst._mounted}</Text>
                <Meter value={diskPercent(r.worst)} />
              </span>
            ),
          },
          { title: translate('growth_today'), align: 'right', render: (_, r) => fmtDelta(r.growth) },
          {
            title: (
              <Tooltip title={translate('days_to_full_hint')}>
                {translate('days_to_full')} <InfoCircleOutlined />
              </Tooltip>
            ),
            align: 'right',
            render: (_, r) => runwayTag(r.days),
          },
        ]}
      />
    </Card>
  );
}
