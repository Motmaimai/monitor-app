import { Card, Table, Tag } from 'antd';
import useLanguage from '@/locale/useLanguage';
import { formatSizeUnits } from '@/utils/helpers';
import { formatRate } from '@/utils/serverHealth';
import { EmptyState, InfoSection } from '@/components/infra';

/** Mạng: các card mạng (agent v2) và lưu lượng gần nhất. */
export default function ServerNetworkTab({ server, latest }) {
  const translate = useLanguage();
  const ifaces = Array.isArray(server.network) ? server.network : [];
  const net = latest?.network;

  return (
    <div className="infra-stack">
      <InfoSection
        title={translate('tab_network')}
        items={[
          { label: translate('ip4'), value: server.ip4 },
          { label: 'MAC', value: server.mac },
          { label: translate('hostname'), value: server.hostname },
        ]}
      />
      {net && (
        <InfoSection
          title={`${translate('network_traffic')} (${net.iface})`}
          items={[
            { label: translate('network_in'), value: formatRate(net.rxSec) },
            { label: translate('network_out'), value: formatRate(net.txSec) },
            { label: translate('total_received'), value: formatSizeUnits(net.rxBytes) },
            { label: translate('total_sent'), value: formatSizeUnits(net.txBytes) },
            { label: 'Errors (rx/tx)', value: `${net.rxErrors ?? 0} / ${net.txErrors ?? 0}` },
            { label: 'Dropped (rx/tx)', value: `${net.rxDropped ?? 0} / ${net.txDropped ?? 0}` },
          ]}
        />
      )}
      <Card size="small" className="infra-section" title={translate('network_interfaces')}>
        {ifaces.length ? (
          <Table
            className="infra-table"
            size="small"
            rowKey={(r, i) => `${r.iface}-${i}`}
            pagination={false}
            scroll={{ x: 'max-content' }}
            dataSource={ifaces}
            columns={[
              { title: 'Interface', dataIndex: 'iface', render: (v, r) => (r.default ? <>{v} <Tag color="blue">default</Tag></> : v) },
              { title: 'IPv4', dataIndex: 'ip4' },
              { title: 'IPv6', dataIndex: 'ip6' },
              { title: 'MAC', dataIndex: 'mac' },
              { title: translate('speed'), dataIndex: 'speed', render: (v) => (v ? `${v} Mbps` : '-') },
              { title: 'DHCP', dataIndex: 'dhcp', render: (v) => (v ? 'Yes' : 'No') },
            ]}
          />
        ) : (
          <EmptyState description={translate('no_agent_data')} />
        )}
      </Card>
    </div>
  );
}
