import React, { useCallback, useEffect, useMemo, useState } from 'react';
import useLanguage from '@/locale/useLanguage';
import { DashboardLayout } from '@/layout';
import { Card, Col, Empty, Row, Segmented, Skeleton, Tooltip, Typography, theme } from 'antd';
import { FullScreen, useFullScreenHandle } from 'react-full-screen';
import { useMonitorContext } from '@/context/monitor';
import {
  ArrowUpOutlined,
  DatabaseOutlined,
  DesktopOutlined,
  EyeOutlined,
  HddOutlined,
} from '@ant-design/icons';
import { request } from '@/request';
import './style.css';
import { formatSizeUnits } from '@/utils/helpers';
import TableInfoModal from '@/components/MonitorModal/TableInfoModal';
import ServerProcessModal from '@/components/MonitorModal/ServerProcessModal';
import { MonthlyGrowthDashboard } from './components/MonthlyGrowthDashboard';

const { Title, Text } = Typography;

/* =====================================================================
 * Page
 * ===================================================================== */
export default function DatabaseModule() {
  const handle = useFullScreenHandle();
  const { state, monitorContextAction } = useMonitorContext();
  const { isFullScreen } = state;

  useEffect(() => {
    if (isFullScreen) {
      handle.enter();
    }
  }, [isFullScreen]);

  const reportChange = useCallback(
    (state, handle) => {
      if (handle === handle) {
        if (!state) {
          monitorContextAction.isFullScreen.stop();
        }
      }
    },
    [handle]
  );

  return (
    <>
      <DashboardLayout>
        <FullScreen handle={handle} onChange={reportChange}>
          <Row gutter={[16, 16]}>
            <Col xs={24} xl={12}>
              <TopGrowingTablesDashboard />
            </Col>
            <Col xs={24} xl={12}>
              <ServerDiskGrowthDashboard />
            </Col>
          </Row>
          <Row>
            <Col span={24}>
              <MonthlyGrowthDashboard />
            </Col>
          </Row>
        </FullScreen>
      </DashboardLayout>
    </>
  );
}

/* =====================================================================
 * Shared UI
 * ===================================================================== */

// Ô thống kê gọn: icon + nhãn + số lớn
function StatTile({ icon, label, value, hint }) {
  const { token } = theme.useToken();
  return (
    <div
      style={{
        flex: 1,
        minWidth: 0,
        display: 'flex',
        alignItems: 'center',
        gap: 14,
        padding: '14px 16px',
        borderRadius: 10,
        background: token.colorFillQuaternary,
        border: `1px solid ${token.colorBorderSecondary}`,
      }}
    >
      <div
        style={{
          width: 40,
          height: 40,
          borderRadius: 10,
          display: 'grid',
          placeItems: 'center',
          fontSize: 18,
          color: token.colorPrimary,
          background: token.colorPrimaryBg,
          flex: 'none',
        }}
      >
        {icon}
      </div>
      <div style={{ minWidth: 0 }}>
        <Text type="secondary" style={{ fontSize: 12 }}>
          {label}
        </Text>
        <div
          className="gm-num"
          style={{ fontSize: 22, fontWeight: 600, lineHeight: 1.25, whiteSpace: 'nowrap' }}
        >
          {value}
        </div>
        {hint && (
          <Text type="secondary" style={{ fontSize: 12 }}>
            {hint}
          </Text>
        )}
      </div>
    </div>
  );
}

/**
 * Danh sách xếp hạng có thanh tiến độ.
 * items: [{ key, name, icon, value, valueLabel, subLabel, onView }]
 *  - value: số dùng để vẽ thanh + tính % đóng góp
 *  - onView: giữ nguyên handler mở modal của từng màn hình
 */
function RankedList({ items, total, loading, emptyText, viewLabel }) {
  const { token } = theme.useToken();

  if (loading) return <Skeleton active paragraph={{ rows: 8 }} />;
  if (!items.length) return <Empty description={emptyText} />;

  const max = Math.max(...items.map((i) => i.value), 1);

  return (
    <div role="list" style={{ display: 'flex', flexDirection: 'column' }}>
      {items.map((item, index) => {
        const isTop = index === 0 && item.value > 0;
        const width = (item.value / max) * 100;
        const share = total > 0 ? (item.value / total) * 100 : 0;
        const barColor = isTop ? token.colorError : token.colorPrimary;

        return (
          <div
            key={item.key}
            role="listitem"
            className="gm-row"
            tabIndex={0}
            onClick={item.onView}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                item.onView();
              }
            }}
            style={{
              display: 'grid',
              gridTemplateColumns: '32px minmax(0, 1fr) auto 32px',
              alignItems: 'center',
              columnGap: 12,
              padding: '10px 8px',
              borderRadius: 8,
              cursor: 'pointer',
            }}
          >
            {/* Hạng */}
            <div
              className="gm-num"
              style={{
                width: 28,
                height: 28,
                borderRadius: 8,
                display: 'grid',
                placeItems: 'center',
                fontSize: 13,
                fontWeight: 600,
                color: isTop ? '#fff' : token.colorTextSecondary,
                background: isTop ? token.colorError : token.colorFillSecondary,
              }}
            >
              {index + 1}
            </div>

            {/* Tên + thanh */}
            <div style={{ minWidth: 0 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, minWidth: 0 }}>
                <span style={{ color: token.colorTextTertiary }}>{item.icon}</span>
                <Text strong ellipsis style={{ fontSize: 14 }}>
                  {item.name}
                </Text>
              </div>
              <div
                style={{
                  height: 6,
                  borderRadius: 3,
                  marginTop: 6,
                  background: token.colorFillSecondary,
                  overflow: 'hidden',
                }}
              >
                <div
                  style={{
                    width: `${width}%`,
                    height: '100%',
                    borderRadius: 3,
                    background: barColor,
                  }}
                />
              </div>
            </div>

            {/* Giá trị */}
            <div style={{ textAlign: 'right', whiteSpace: 'nowrap' }}>
              <div
                className="gm-num"
                style={{
                  fontWeight: 600,
                  fontSize: 14,
                  color: item.value > 0 ? token.colorText : token.colorTextTertiary,
                }}
              >
                {item.value > 0 && (
                  <ArrowUpOutlined style={{ fontSize: 11, marginRight: 4, color: barColor }} />
                )}
                {item.valueLabel}
              </div>
              <Text type="secondary" className="gm-num" style={{ fontSize: 12 }}>
                {item.subLabel ?? `${share.toFixed(0)}%`}
              </Text>
            </div>

            {/* Xem chi tiết (cùng handler với click cả dòng) */}
            <Tooltip title={viewLabel}>
              <span
                className="gm-eye"
                style={{ color: token.colorPrimary, fontSize: 16, textAlign: 'center' }}
              >
                <EyeOutlined />
              </span>
            </Tooltip>
          </div>
        );
      })}
    </div>
  );
}

function PanelStyles() {
  const { token } = theme.useToken();
  return (
    <style>{`
      .gm-num { font-variant-numeric: tabular-nums; }
      .gm-row { transition: background .15s; }
      .gm-row:hover { background: ${token.colorFillTertiary}; }
      .gm-row:focus-visible { outline: 2px solid ${token.colorPrimary}; outline-offset: -2px; }
      .gm-row .gm-eye { opacity: .45; transition: opacity .15s; }
      .gm-row:hover .gm-eye, .gm-row:focus-visible .gm-eye { opacity: 1; }
      @media (prefers-reduced-motion: reduce) {
        .gm-row, .gm-row .gm-eye { transition: none; }
      }
    `}</style>
  );
}

/* =====================================================================
 * Top growing tables
 * ===================================================================== */
export function TopGrowingTablesDashboard() {
  const translate = useLanguage();
  const { token } = theme.useToken();
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [sortBy, setSortBy] = useState('growBytes');
  const [tableSelected, setTableSelected] = useState();
  const { monitorContextAction } = useMonitorContext();
  const { modalTableInfo } = monitorContextAction;

  const totalGrowth = useMemo(() => data.reduce((s, v) => s + (v.growBytes || 0), 0), [data]);

  const totalRows = useMemo(() => data.reduce((s, v) => s + (v.growRows || 0), 0), [data]);

  const sorted = useMemo(
    () => [...data].sort((a, b) => (b[sortBy] || 0) - (a[sortBy] || 0)),
    [data, sortBy]
  );

  const topTableChange = () => {
    setLoading(true);
    request
      .get({ entity: 'table-history/top-table-change' })
      .then((response) => {
        if (response.success) {
          setData(response.result);
        }
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    if (tableSelected) {
      modalTableInfo.open();
    }
  }, [tableSelected]);

  useEffect(() => {
    topTableChange();
  }, []);

  const items = sorted.map((t) => ({
    key: t.name,
    name: t.name,
    icon: <DatabaseOutlined />,
    value: t[sortBy] || 0,
    valueLabel:
      sortBy === 'growBytes'
        ? formatSizeUnits((t.growBytes || 0) * 1024)
        : `+${(t.growRows || 0).toLocaleString()}`,
    subLabel:
      sortBy === 'growBytes'
        ? `+${(t.growRows || 0).toLocaleString()} ${translate('row_increase')}`
        : formatSizeUnits((t.growBytes || 0) * 1024),
    onView: () => setTableSelected(t.name), // logic cũ: set tên bảng -> effect mở modal
  }));

  return (
    <div className="p-6 space-y-6">
      <PanelStyles />
      <Title level={3}>{translate('database_growth_monitor')}</Title>

      <Card
        style={{ borderRadius: 12, border: `1px solid ${token.colorBorderSecondary}` }}
        bodyStyle={{ padding: 20 }}
      >
        <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', marginBottom: 20 }}>
          <StatTile
            icon={<ArrowUpOutlined />}
            label={translate('total_growth_today')}
            value={formatSizeUnits(totalGrowth * 1024)}
            hint={`${data.length} ${translate('top_10_growing_tables')}`}
          />
          <StatTile
            icon={<DatabaseOutlined />}
            label={translate('rows_added')}
            value={totalRows?.toLocaleString()}
          />
        </div>

        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: 8,
            marginBottom: 8,
          }}
        >
          <Text strong style={{ fontSize: 16 }}>
            {translate('top_10_growing_tables')}
          </Text>
          <Segmented
            size="small"
            value={sortBy}
            onChange={setSortBy}
            options={[
              { label: translate('growth_size'), value: 'growBytes' },
              { label: translate('row_increase'), value: 'growRows' },
            ]}
          />
        </div>

        <RankedList
          items={items}
          total={sortBy === 'growBytes' ? totalGrowth : totalRows}
          loading={loading}
          emptyText="No table growth recorded today"
          viewLabel={translate('view_details')}
        />
      </Card>

      <TableInfoModal tableName={tableSelected} />
    </div>
  );
}

/* =====================================================================
 * Server disk growth
 * ===================================================================== */
export function ServerDiskGrowthDashboard() {
  const translate = useLanguage();
  const { token } = theme.useToken();
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [serverSelected, setServerSelected] = useState();
  const { monitorContextAction } = useMonitorContext();
  const { modalServerProcess } = monitorContextAction;

  const topTableChange = () => {
    setLoading(true);
    request
      .get({ entity: 'server-process/change-disk-today' })
      .then((response) => {
        if (response.success) {
          setData(response.result);
        }
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    topTableChange();
  }, []);

  const totalGrowth = useMemo(() => data.reduce((s, v) => s + (v.growBytes || 0), 0), [data]);

  const growingServers = useMemo(() => data.filter((v) => v.growBytes > 0).length, [data]);

  const sorted = useMemo(() => [...data].sort((a, b) => (b.growBytes || 0) - (a.growBytes || 0)), [data]);

  useEffect(() => {
    if (serverSelected) {
      modalServerProcess.open();
    }
  }, [serverSelected]);

  const items = sorted.map((s) => ({
    key: s.uuid || s.ip,
    name: s.ip,
    icon: <DesktopOutlined />,
    value: s.growBytes || 0,
    valueLabel: s.growBytes > 0 ? formatSizeUnits(s.growBytes) : '0 bytes',
    onView: () => setServerSelected(s.ip), // logic cũ: set IP server -> effect mở modal
  }));

  return (
    <div className="p-6 space-y-6">
      <PanelStyles />
      <Title level={3}>{translate('server_disk_growth_monitor')}</Title>

      <Card
        style={{ borderRadius: 12, border: `1px solid ${token.colorBorderSecondary}` }}
        bodyStyle={{ padding: 20 }}
      >
        <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', marginBottom: 20 }}>
          <StatTile
            icon={<HddOutlined />}
            label={translate('total_disk_growth_today')}
            value={formatSizeUnits(totalGrowth)}
            hint={`${data.length} servers`}
          />
          <StatTile
            icon={<ArrowUpOutlined />}
            label={translate('servers_growing')}
            value={`${growingServers} / ${data.length}`}
          />
        </div>

        <div style={{ marginBottom: 8 }}>
          <Text strong style={{ fontSize: 16 }}>
            {translate('disk_usage_change_yesterday_to_today')}
          </Text>
        </div>

        <RankedList
          items={items}
          total={totalGrowth}
          loading={loading}
          emptyText="No disk changes recorded"
          viewLabel={translate('view_details')}
        />
      </Card>

      <ServerProcessModal serverIp={serverSelected} />
    </div>
  );
}