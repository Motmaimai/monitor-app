import { Space, Table, Tag } from 'antd';
import { ArrowDownOutlined, ArrowUpOutlined } from '@ant-design/icons';
import { formatSizeUnits } from '@/utils/helpers';
import { formatRate, formatUptime } from '@/utils/serverHealth';

const isNum = (v) => typeof v === 'number' && !Number.isNaN(v);

const PERF_LABELS = {
  diskQueue: 'Hàng đợi đĩa',
  diskReadMs: 'Đọc (ms)',
  diskWriteMs: 'Ghi (ms)',
  diskBusy: 'Đĩa bận (%)',
  cpuQueue: 'Hàng đợi CPU',
  pagesSec: 'Pages/s',
  tcpEstablished: 'TCP',
  loadAvg: 'Load avg',
  diskReadPerSec: 'Đọc/s',
  diskWritePerSec: 'Ghi/s',
};

// Chi tiết 1 snapshot: top process (chỉ có khi tải cao), service, mạng, perf counter.
export default function SnapshotDetail({ record, translate }) {
  const procColumns = [
    { title: 'PID', dataIndex: 'pid', width: 80 },
    { title: translate('name'), dataIndex: 'name' },
    { title: 'CPU %', dataIndex: 'cpu', width: 80, render: (v) => (isNum(v) ? v.toFixed(1) : '-') },
    { title: 'RAM %', dataIndex: 'mem', width: 80, render: (v) => (isNum(v) ? v.toFixed(1) : '-') },
    { title: 'RSS', dataIndex: 'memRss', width: 110, render: (v) => (isNum(v) ? formatSizeUnits(v * 1024) : '-') },
  ];
  const tp = record.topProcesses;
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      <Space size={[16, 4]} wrap style={{ fontSize: 12 }}>
        {record.uptime != null && <span>Uptime: <b>{formatUptime(record.uptime)}</b></span>}
        {record.network && (
          <span>
            {translate('network')}: <ArrowDownOutlined /> {formatRate(record.network.rxSec)} <ArrowUpOutlined />{' '}
            {formatRate(record.network.txSec)}
          </span>
        )}
        {record.perf &&
          Object.keys(record.perf).map((k) => (
            <span key={k}>
              {PERF_LABELS[k] || k}: <b>{Array.isArray(record.perf[k]) ? record.perf[k].join(' / ') : record.perf[k] ?? '-'}</b>
            </span>
          ))}
        {(record.services || []).map((sv) => (
          <Tag key={sv.name} color={sv.running ? 'green' : 'red'}>
            {sv.name}
          </Tag>
        ))}
      </Space>
      {tp && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(380px, 1fr))', gap: 12 }}>
          <Table
            size="small"
            rowKey="pid"
            title={() => `${translate('top_process_cpu')} (${tp.total ?? '-'} processes)`}
            columns={procColumns}
            dataSource={tp.byCpu}
            pagination={false}
          />
          <Table
            size="small"
            rowKey="pid"
            title={() => translate('top_process_ram')}
            columns={procColumns}
            dataSource={tp.byMem}
            pagination={false}
          />
        </div>
      )}
    </div>
  );
}
