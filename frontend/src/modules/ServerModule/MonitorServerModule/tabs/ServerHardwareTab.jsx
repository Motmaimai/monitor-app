import { Card, Table } from 'antd';
import useLanguage from '@/locale/useLanguage';
import { formatSizeUnits } from '@/utils/helpers';
import { EmptyState, InfoSection } from '@/components/infra';

/** Phần cứng: hệ thống, CPU, hệ điều hành, các thanh RAM (memLayout) - dữ liệu do agent gửi. */
export default function ServerHardwareTab({ server }) {
  const translate = useLanguage();
  const os = server.os || {};
  const cpu = server.cpu || {};
  const memory = Array.isArray(server.memory) ? server.memory : [];

  return (
    <div className="infra-stack">
      <div className="infra-grid-2">
        <InfoSection
          title={translate('system')}
          column={1}
          items={[
            { label: translate('manufacturer'), value: server.manufacturer },
            { label: translate('model'), value: server.model },
            { label: translate('serial'), value: server.serial && server.serial !== '-' ? server.serial : null },
            { label: 'SKU', value: server.sku && server.sku !== '-' ? server.sku : null },
            { label: 'UUID', value: server.uuid },
            { label: 'BIOS', value: server.bios?.vendor ? `${server.bios.vendor} ${server.bios.version || ''} ${server.bios.releaseDate || ''}` : null },
          ]}
        />
        <InfoSection
          title={translate('operating_system')}
          column={1}
          items={[
            { label: translate('hostname'), value: server.hostname || os.hostname },
            { label: 'OS', value: os.distro },
            { label: translate('version'), value: [os.release, os.build].filter(Boolean).join(' / ') },
            { label: 'Kernel', value: os.kernel },
            { label: translate('architecture'), value: os.arch },
            { label: 'Service pack', value: os.servicepack },
          ]}
        />
      </div>
      <InfoSection
        title="CPU"
        items={[
          { label: translate('model'), value: [cpu.manufacturer, cpu.brand].filter(Boolean).join(' ') },
          { label: translate('speed'), value: cpu.speed ? `${cpu.speed} GHz` : null },
          { label: translate('physical_cores'), value: cpu.physicalCores },
          { label: translate('logical_cores'), value: cpu.cores },
          { label: 'Socket', value: cpu.processors },
        ]}
      />
      <Card size="small" className="infra-section" title={`RAM (${memory.length})`}>
        {memory.length ? (
          <Table
            className="infra-table"
            size="small"
            rowKey={(r, i) => `${r.bank}-${i}`}
            pagination={false}
            scroll={{ x: 'max-content' }}
            dataSource={memory}
            columns={[
              { title: 'Bank', dataIndex: 'bank' },
              { title: translate('capacity'), dataIndex: 'size', render: (v) => formatSizeUnits(v) },
              { title: translate('type'), dataIndex: 'type' },
              { title: 'MHz', dataIndex: 'clockSpeed' },
              { title: 'Form factor', dataIndex: 'formFactor' },
              { title: translate('manufacturer'), dataIndex: 'manufacturer' },
              { title: 'Part number', dataIndex: 'partNum' },
            ]}
          />
        ) : (
          <EmptyState />
        )}
      </Card>
    </div>
  );
}
