import { Card, Table, Tag } from 'antd';
import useLanguage from '@/locale/useLanguage';
import { formatSizeUnits } from '@/utils/helpers';
import { diskPercent } from '@/utils/serverHealth';
import { Meter } from '@/modules/OverviewModule/components/TopServers';
import { EmptyState } from '@/components/infra';

/** Lưu trữ: phân vùng (snapshot mới nhất) và ổ đĩa vật lý (diskLayout). */
export default function ServerStorageTab({ server, latest }) {
  const translate = useLanguage();
  const volumes = Array.isArray(latest?.disk) ? latest.disk : [];
  const physical = Array.isArray(server.filesystem) ? server.filesystem : [];

  return (
    <div className="infra-stack">
      <Card size="small" className="infra-section" title={translate('volumes')}>
        {volumes.length ? (
          <Table
            className="infra-table"
            size="small"
            rowKey={(r, i) => `${r._mounted}-${i}`}
            pagination={false}
            scroll={{ x: 'max-content' }}
            dataSource={volumes}
            columns={[
              { title: translate('mount'), dataIndex: '_mounted' },
              { title: translate('filesystem'), dataIndex: '_filesystem' },
              { title: translate('capacity'), dataIndex: '_blocks', align: 'right', render: (v) => formatSizeUnits(v) },
              { title: translate('usage'), dataIndex: '_used', align: 'right', render: (v) => formatSizeUnits(v) },
              { title: translate('free'), dataIndex: '_available', align: 'right', render: (v) => formatSizeUnits(v) },
              { title: '%', key: 'pct', width: 160, render: (_, r) => <Meter value={diskPercent(r)} /> },
            ]}
          />
        ) : (
          <EmptyState description={translate('no_agent_data')} />
        )}
      </Card>
      <Card size="small" className="infra-section" title={translate('physical_disks')}>
        {physical.length ? (
          <Table
            className="infra-table"
            size="small"
            rowKey={(r, i) => `${r.device || r.name}-${i}`}
            pagination={false}
            scroll={{ x: 'max-content' }}
            dataSource={physical}
            columns={[
              { title: translate('name'), dataIndex: 'name' },
              { title: translate('type'), dataIndex: 'type' },
              { title: translate('manufacturer'), dataIndex: 'vendor' },
              { title: translate('capacity'), dataIndex: 'size', align: 'right', render: (v) => formatSizeUnits(v) },
              { title: 'Interface', dataIndex: 'interfaceType' },
              { title: translate('serial'), dataIndex: 'serialNum' },
              {
                title: 'SMART',
                dataIndex: 'smartStatus',
                render: (v) => (v ? <Tag color={/ok/i.test(v) ? 'green' : 'orange'}>{v}</Tag> : '-'),
              },
            ]}
          />
        ) : (
          <EmptyState description={translate('no_agent_data')} />
        )}
      </Card>
    </div>
  );
}
