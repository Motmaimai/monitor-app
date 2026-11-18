import { useMemo, useState } from 'react';
import { Button, Card, Input, Segmented, Select, Space, Table, Tag, Tooltip, Typography } from 'antd';
import { EnvironmentOutlined, RightOutlined, SearchOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import useLanguage from '@/locale/useLanguage';
import useCanAccess from '@/hooks/useCanAccess';
import { formatDatetime } from '@/utils/helpers';
import {
  DEVICE_TYPES,
  DeviceStatusBadge,
  DeviceTypeIcon,
  STATUS_ORDER,
  TYPE_ORDER,
  detailPath,
  timeAgo,
} from '@/components/infra';

const { Text } = Typography;

/**
 * Bảng thiết bị toàn hệ thống theo trạng thái. Mặc định chỉ hiện thiết bị đang có vấn đề
 * (offline/warning) để quản trị viên xử lý trước.
 */
export default function DeviceStatusTable({ devices, statusFilter, onStatusFilter, loading }) {
  const translate = useLanguage();
  const navigate = useNavigate();
  const can = useCanAccess();
  const [type, setType] = useState();
  const [query, setQuery] = useState('');

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    return (devices || [])
      .filter((d) =>
        statusFilter === 'problem'
          ? d.status === 'offline' || d.status === 'warning'
          : statusFilter === 'all' || !statusFilter
          ? true
          : d.status === statusFilter
      )
      .filter((d) => !type || d.type === type)
      .filter(
        (d) =>
          !q ||
          (d.title || '').toLowerCase().includes(q) ||
          (d.ip4 || '').includes(q) ||
          (d.part?.name || '').toLowerCase().includes(q)
      )
      .sort(
        (a, b) =>
          STATUS_ORDER.indexOf(a.status) - STATUS_ORDER.indexOf(b.status) ||
          TYPE_ORDER.indexOf(a.type) - TYPE_ORDER.indexOf(b.type) ||
          (a.location || 0) - (b.location || 0)
      );
  }, [devices, statusFilter, type, query]);

  const columns = [
    {
      title: translate('status'),
      dataIndex: 'status',
      width: 130,
      render: (s, r) => <DeviceStatusBadge status={s} time={r.time} checkedAt={r.checkedAt} />,
    },
    {
      title: translate('device_name'),
      dataIndex: 'title',
      render: (title, r) => (
        <Space size={8}>
          <DeviceTypeIcon type={r.type} />
          <span>
            <Text strong>{title || '-'}</Text>
            <br />
            <Text type="secondary" style={{ fontSize: 12 }}>
              {translate(DEVICE_TYPES[r.type]?.label)}
              {r.part?.name ? ` · ${r.part.name}` : ''}
            </Text>
          </span>
        </Space>
      ),
    },
    { title: 'IP', dataIndex: 'ip4', width: 140, render: (ip) => <Text copyable={{ text: ip }}>{ip}</Text> },
    {
      title: translate('response_time'),
      dataIndex: 'time',
      width: 110,
      align: 'right',
      responsive: ['md'],
      render: (t) => (t != null ? `${t} ms` : '-'),
    },
    {
      title: translate('last_seen'),
      dataIndex: 'lastAliveAt',
      width: 120,
      responsive: ['lg'],
      render: (d) =>
        d ? (
          <Tooltip title={formatDatetime(d)}>{timeAgo(d)}</Tooltip>
        ) : (
          <Text type="secondary">-</Text>
        ),
    },
    {
      title: '',
      key: 'actions',
      width: 84,
      align: 'right',
      render: (_, r) => {
        const path = detailPath(r.type, r.ip4);
        return (
          <Space size={2}>
            {r.maps?.length > 0 && (
              <Tooltip title={translate('view_on_map')}>
                <Button
                  type="text"
                  size="small"
                  icon={<EnvironmentOutlined />}
                  onClick={() => navigate(`/infra-map?map=${r.maps[0]}&ip=${r.ip4}`)}
                />
              </Tooltip>
            )}
            {can(path) && (
              <Tooltip title={translate('view_details')}>
                <Button type="text" size="small" icon={<RightOutlined />} onClick={() => navigate(path)} />
              </Tooltip>
            )}
          </Space>
        );
      },
    },
  ];

  return (
    <Card
      size="small"
      className="infra-section"
      title={translate('device_status')}
      extra={
        <Segmented
          size="small"
          value={statusFilter === 'all' ? 'all' : 'problem'}
          onChange={onStatusFilter}
          options={[
            { value: 'problem', label: translate('needs_attention') },
            { value: 'all', label: translate('all') },
          ]}
        />
      }
    >
      <div className="infra-toolbar">
        <Space wrap size={8}>
          <Input
            allowClear
            size="small"
            prefix={<SearchOutlined />}
            placeholder={translate('search_device_placeholder')}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            style={{ width: 240 }}
          />
          <Select
            allowClear
            size="small"
            placeholder={translate('device_type')}
            value={type}
            onChange={setType}
            style={{ width: 150 }}
            options={TYPE_ORDER.map((t) => ({ value: t, label: <DeviceTypeIcon type={t} withLabel /> }))}
          />
          {statusFilter && statusFilter !== 'problem' && statusFilter !== 'all' && (
            <Tag closable onClose={() => onStatusFilter('problem')} style={{ margin: 0 }}>
              <DeviceStatusBadge status={statusFilter} />
            </Tag>
          )}
        </Space>
        <Text type="secondary" style={{ fontSize: 12 }}>
          {rows.length} / {(devices || []).length}
        </Text>
      </div>
      <Table
        className="infra-table"
        size="small"
        rowKey={(r) => `${r.type}-${r._id}`}
        loading={loading}
        columns={columns}
        dataSource={rows}
        pagination={{ pageSize: 20, size: 'small', hideOnSinglePage: true, showSizeChanger: false }}
        locale={{
          emptyText:
            statusFilter === 'problem' ? translate('no_problem_devices') : translate('no_data'),
        }}
      />
    </Card>
  );
}
