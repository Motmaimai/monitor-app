import { useEffect, useMemo, useState } from 'react';
import { Card, Table, Typography } from 'antd';
import { useNavigate } from 'react-router-dom';
import useLanguage from '@/locale/useLanguage';
import useCanAccess from '@/hooks/useCanAccess';
import { request } from '@/request';
import { formatSizeUnits } from '@/utils/helpers';
import { diskPercent, isLocalDisk } from '@/utils/serverHealth';
import { Meter } from '@/modules/OverviewModule/components/TopServers';
import { detailPath } from '@/components/infra';

const { Text } = Typography;

/** Ổ đĩa đầy nhất của các server (theo snapshot mới nhất), xếp giảm dần. */
export default function DiskUsage() {
  const translate = useLanguage();
  const navigate = useNavigate();
  const can = useCanAccess();
  const [servers, setServers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    request.get({ entity: 'server/processAll' }).then((res) => {
      if (res?.success && Array.isArray(res.result)) setServers(res.result);
      setLoading(false);
    });
  }, []);

  const rows = useMemo(() => {
    const out = [];
    servers.forEach((s) =>
      (s.process?.disk || []).filter(isLocalDisk).forEach((d) =>
        out.push({ key: `${s._id}-${d._mounted}`, ip4: s.ip4, title: s.title, mount: d._mounted, pct: diskPercent(d), free: d._available, total: d._blocks })
      )
    );
    return out.sort((a, b) => b.pct - a.pct).slice(0, 10);
  }, [servers]);

  const columns = [
    {
      title: translate('server'),
      render: (_, r) => (
        <span>
          <Text strong>{r.title || r.ip4}</Text> <Text type="secondary">{r.mount}</Text>
          <br />
          <Text type="secondary" style={{ fontSize: 12 }}>
            {translate('free')} {formatSizeUnits(r.free)} / {formatSizeUnits(r.total)}
          </Text>
        </span>
      ),
    },
    { title: '%', width: 140, render: (_, r) => <Meter value={r.pct} /> },
  ];

  return (
    <Card size="small" className="infra-section" title={translate('fullest_disks')}>
      <Table
        className="infra-table"
        size="small"
        loading={loading}
        columns={columns}
        dataSource={rows}
        pagination={false}
        onRow={(r) => {
          const path = detailPath('server', r.ip4);
          return can(path) ? { onClick: () => navigate(path), style: { cursor: 'pointer' } } : {};
        }}
      />
    </Card>
  );
}
