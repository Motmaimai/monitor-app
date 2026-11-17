import useLanguage from "@/locale/useLanguage";
import { request } from "@/request";
import { formatSizeUnits } from "@/utils/helpers";
import { Alert, Card, Col, Empty, Row, Skeleton, Tooltip, Typography, theme } from "antd";
import { useEffect, useMemo, useState } from "react";

const { Title, Text } = Typography;

// growBytes từ API đang tính theo KB => nhân 1024 như code cũ
const fmt = (kb) => formatSizeUnits((kb || 0) * 1024);

const PALETTE = ["#2f54eb", "#13a8a8", "#fa8c16", "#eb2f96", "#722ed1", "#52c41a"];
const OTHERS_COLOR = "#bfbfbf";
const CHART_HEIGHT = 220;
const HEATMAP_ROWS = 20;
const COLOR_COUNT = PALETTE.length;

export function MonthlyGrowthDashboard() {
  const translate = useLanguage();
  const { token } = theme.useToken();
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(false);
  const [selected, setSelected] = useState(null);

  useEffect(() => {
    let active = true;
    setLoading(true);
    request
      .get({ entity: "table-history/top-table-change-monthly" })
      .then((response) => {
        if (!active) return;
        if (response?.success) setData(response.result || []);
        else setError(true);
      })
      .catch(() => { if (active) setError(true); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  // ---------- Xử lý dữ liệu ----------
  const { months, tables, colorOf, kpi } = useMemo(() => {
    const months = [...data]
      .sort((a, b) => a._id.year - b._id.year || a._id.month - b._id.month)
      .map((m) => {
        const items = [...m.top15].sort((a, b) => b.growBytes - a.growBytes);
        return {
          key: m.period,
          period: m.period,
          label: `${String(m._id.month).padStart(2, "0")}/${String(m._id.year).slice(2)}`,
          items,
          total: items.reduce((s, t) => s + t.growBytes, 0),
        };
      });

    const stats = new Map();
    months.forEach((m) =>
      m.items.forEach((t) => {
        const s = stats.get(t.name) || { name: t.name, total: 0, count: 0, max: 0 };
        s.total += t.growBytes;
        s.count += 1;
        s.max = Math.max(s.max, t.growBytes);
        stats.set(t.name, s);
      })
    );
    const tables = [...stats.values()].sort((a, b) => b.total - a.total);
    const rank = new Map(tables.map((t, i) => [t.name, i]));
    const colorOf = (name) => {
      const r = rank.get(name);
      return r !== undefined && r < COLOR_COUNT ? PALETTE[r] : OTHERS_COLOR;
    };

    const grand = months.reduce((s, m) => s + m.total, 0);
    const peak = months.reduce((p, m) => (!p || m.total > p.total ? m : p), null);
    const kpi = {
      grand,
      avg: months.length ? grand / months.length : 0,
      peak,
      topTable: tables[0],
      topShare: tables[0] && grand ? (tables[0].total / grand) * 100 : 0,
    };
    return { months, tables, colorOf, kpi };
  }, [data]);

  const activeKey = selected || months[months.length - 1]?.key;
  const activeMonth = months.find((m) => m.key === activeKey);
  const activeIndex = months.findIndex((m) => m.key === activeKey);
  const prevMonth = activeIndex > 0 ? months[activeIndex - 1] : null;
  const maxTotal = Math.max(...months.map((m) => m.total), 1);

  const heatTables = tables.slice(0, HEATMAP_ROWS);
  const heatMax = Math.max(...heatTables.map((t) => t.max), 1);

  const cardStyle = {
    borderRadius: 12,
    border: `1px solid ${token.colorBorderSecondary}`,
    height: "100%",
  };

  // ---------- Loading ----------
  if (loading) {
    return (
      <div style={{ padding: 24 }}>
        <Skeleton.Input active style={{ width: 280, marginBottom: 20 }} />
        <Row gutter={[16, 16]}>
          {[...Array(4)].map((_, i) => (
            <Col xs={24} sm={12} lg={6} key={i}>
              <Card style={cardStyle}>
                <Skeleton active paragraph={{ rows: 1 }} />
              </Card>
            </Col>
          ))}
          <Col span={24}>
            <Card style={cardStyle}>
              <Skeleton active paragraph={{ rows: 6 }} />
            </Card>
          </Col>
        </Row>
      </div>
    );
  }

  if (error) return <Alert showIcon type="error" message="Không tải được dữ liệu tăng trưởng theo tháng. Vui lòng làm mới." />;

  if (!months.length) {
    return (
      <div style={{ padding: 24 }}>
        <Title level={3}>{translate("monthly_growth_calendar")}</Title>
        <Empty description="No growth data available yet" />
      </div>
    );
  }

  const first = months[0];
  const last = months[months.length - 1];

  return (
    <div style={{ padding: 24 }} className="mgd-root">
      <style>{`
        .mgd-col { cursor: pointer; border-radius: 8px; transition: background .15s; }
        .mgd-col:hover { background: ${token.colorFillTertiary}; }
        .mgd-col:focus-visible { outline: 2px solid ${token.colorPrimary}; outline-offset: 2px; }
        .mgd-col.is-active { background: ${token.colorPrimaryBg}; }
        .mgd-seg { transition: filter .15s; }
        .mgd-col:hover .mgd-seg { filter: brightness(1.08); }
        .mgd-heat-cell { transition: transform .12s; }
        .mgd-heat-cell:hover { transform: scale(1.06); position: relative; z-index: 1; }
        .mgd-heat-head { cursor: pointer; }
        .mgd-heat-head:hover { color: ${token.colorPrimary}; }
        .mgd-num { font-variant-numeric: tabular-nums; }
        .mgd-scroll { overflow-x: auto; }
        @media (prefers-reduced-motion: reduce) {
          .mgd-col, .mgd-seg, .mgd-heat-cell { transition: none; }
        }
      `}</style>

      {/* ---------- Header ---------- */}
      <div style={{ marginBottom: 20 }}>
        <Title level={3} style={{ marginBottom: 2 }}>
          {translate("monthly_growth_calendar")}
        </Title>
        <Text type="secondary">
          Top 10 fastest-growing tables per month, {first.period} to {last.period}
        </Text>
      </div>

      {/* ---------- KPI ---------- */}
      <Row gutter={[16, 16]} style={{ marginBottom: 16 }}>
        <Col xs={24} sm={12} lg={6}>
          <Card style={cardStyle} bodyStyle={{ padding: 20 }}>
            <Text type="secondary">Total growth (top 10 tables)</Text>
            <div className="mgd-num" style={{ fontSize: 28, fontWeight: 600, lineHeight: 1.3 }}>
              {fmt(kpi.grand)}
            </div>
            <Text type="secondary">over {months.length} months</Text>
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card style={cardStyle} bodyStyle={{ padding: 20 }}>
            <Text type="secondary">Average per month</Text>
            <div className="mgd-num" style={{ fontSize: 28, fontWeight: 600, lineHeight: 1.3 }}>
              {fmt(kpi.avg)}
            </div>
            <Text type="secondary">across all months shown</Text>
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card style={cardStyle} bodyStyle={{ padding: 20 }}>
            <Text type="secondary">Peak month</Text>
            <div className="mgd-num" style={{ fontSize: 28, fontWeight: 600, lineHeight: 1.3 }}>
              {kpi.peak?.period}
            </div>
            <Text type="secondary">{fmt(kpi.peak?.total)} added</Text>
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card style={cardStyle} bodyStyle={{ padding: 20 }}>
            <Text type="secondary">Biggest contributor</Text>
            <div
              style={{
                fontSize: 22,
                fontWeight: 600,
                lineHeight: 1.5,
                display: "flex",
                alignItems: "center",
                gap: 8,
              }}
            >
              <span
                style={{
                  width: 10,
                  height: 10,
                  borderRadius: 3,
                  background: colorOf(kpi.topTable?.name),
                  flex: "none",
                }}
              />
              <span style={{ overflow: "hidden", textOverflow: "ellipsis" }}>
                {kpi.topTable?.name}
              </span>
            </div>
            <Text type="secondary">
              {kpi.topShare.toFixed(0)}% of all growth, in the top 10 for {kpi.topTable?.count} months
            </Text>
          </Card>
        </Col>
      </Row>

      {/* ---------- Timeline + chi tiết tháng ---------- */}
      <Row gutter={[16, 16]} style={{ marginBottom: 16 }}>
        <Col xs={24} xl={15}>
          <Card style={cardStyle} bodyStyle={{ padding: 20 }}>
            <div style={{ display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: 8 }}>
              <div>
                <Text strong style={{ fontSize: 16 }}>
                  Monthly growth by table
                </Text>
                <div>
                  <Text type="secondary">Select a month to see its ranking</Text>
                </div>
              </div>
              <div style={{ display: "flex", gap: 12, flexWrap: "wrap", alignItems: "center" }}>
                {tables.slice(0, COLOR_COUNT).map((t) => (
                  <span key={t.name} style={{ display: "inline-flex", alignItems: "center", gap: 6, fontSize: 12 }}>
                    <span style={{ width: 8, height: 8, borderRadius: 2, background: colorOf(t.name) }} />
                    {t.name}
                  </span>
                ))}
                <span style={{ display: "inline-flex", alignItems: "center", gap: 6, fontSize: 12 }}>
                  <span style={{ width: 8, height: 8, borderRadius: 2, background: OTHERS_COLOR }} />
                  Others
                </span>
              </div>
            </div>

            <div className="mgd-scroll" style={{ marginTop: 20 }}>
              <div style={{ display: "flex", gap: 6, minWidth: months.length * 52, alignItems: "flex-end" }}>
                {months.map((m) => {
                  const isActive = m.key === activeKey;
                  const colHeight = (m.total / maxTotal) * CHART_HEIGHT;
                  return (
                    <div
                      key={m.key}
                      className={`mgd-col${isActive ? " is-active" : ""}`}
                      role="button"
                      tabIndex={0}
                      aria-pressed={isActive}
                      aria-label={`${m.period}: ${fmt(m.total)}`}
                      onClick={() => setSelected(m.key)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" || e.key === " ") {
                          e.preventDefault();
                          setSelected(m.key);
                        }
                      }}
                      style={{ flex: 1, padding: "8px 4px 6px", textAlign: "center" }}
                    >
                      <div className="mgd-num" style={{ fontSize: 11, color: token.colorTextSecondary, height: 16 }}>
                        {fmt(m.total)}
                      </div>
                      <div
                        style={{
                          height: CHART_HEIGHT,
                          display: "flex",
                          flexDirection: "column-reverse",
                          justifyContent: "flex-start",
                        }}
                      >
                        <div
                          style={{
                            height: colHeight,
                            display: "flex",
                            flexDirection: "column",
                            borderRadius: 6,
                            overflow: "hidden",
                            width: "70%",
                            minWidth: 22,
                            margin: "0 auto",
                            marginTop: "auto",
                          }}
                        >
                          {groupSegments(m.items, colorOf).map((seg) => (
                            <Tooltip
                              key={seg.name}
                              title={`${seg.name}: ${fmt(seg.bytes)}`}
                              mouseEnterDelay={0.1}
                            >
                              <div
                                className="mgd-seg"
                                style={{
                                  height: `${(seg.bytes / m.total) * 100}%`,
                                  background: seg.color,
                                  minHeight: 2,
                                  borderTop: `1px solid ${token.colorBgContainer}`,
                                }}
                              />
                            </Tooltip>
                          ))}
                        </div>
                      </div>
                      <div
                        className="mgd-num"
                        style={{
                          marginTop: 8,
                          fontSize: 12,
                          fontWeight: isActive ? 600 : 400,
                          color: isActive ? token.colorPrimary : token.colorTextSecondary,
                        }}
                      >
                        {m.label}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </Card>
        </Col>

        <Col xs={24} xl={9}>
          <Card style={cardStyle} bodyStyle={{ padding: 20 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
              <Text strong style={{ fontSize: 16 }}>
                Ranking for {activeMonth?.period}
              </Text>
              <Text className="mgd-num" type="secondary">
                {fmt(activeMonth?.total)}
              </Text>
            </div>
            {prevMonth && (
              <div style={{ marginBottom: 12 }}>
                <DeltaText current={activeMonth.total} previous={prevMonth.total} prevLabel={prevMonth.period} />
              </div>
            )}

            <div style={{ display: "flex", flexDirection: "column", gap: 10, marginTop: prevMonth ? 0 : 12 }}>
              {activeMonth?.items.map((t, i) => {
                const pct = (t.growBytes / activeMonth.items[0].growBytes) * 100;
                const share = (t.growBytes / activeMonth.total) * 100;
                return (
                  <div key={t.name}>
                    <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13, marginBottom: 4 }}>
                      <span style={{ display: "inline-flex", alignItems: "center", gap: 8, minWidth: 0 }}>
                        <span
                          className="mgd-num"
                          style={{ width: 18, color: token.colorTextTertiary, textAlign: "right" }}
                        >
                          {i + 1}
                        </span>
                        <span style={{ fontWeight: i === 0 ? 600 : 400, overflow: "hidden", textOverflow: "ellipsis" }}>
                          {t.name}
                        </span>
                      </span>
                      <span className="mgd-num" style={{ flex: "none", marginLeft: 8 }}>
                        {fmt(t.growBytes)}
                        <span style={{ color: token.colorTextTertiary, marginLeft: 6 }}>{share.toFixed(0)}%</span>
                      </span>
                    </div>
                    <div
                      style={{
                        height: 6,
                        borderRadius: 3,
                        background: token.colorFillSecondary,
                        marginLeft: 26,
                      }}
                    >
                      <div
                        style={{
                          width: `${pct}%`,
                          height: "100%",
                          borderRadius: 3,
                          background: colorOf(t.name),
                        }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </Card>
        </Col>
      </Row>

      {/* ---------- Heatmap ---------- */}
      <Card style={cardStyle} bodyStyle={{ padding: 20 }}>
        <div style={{ marginBottom: 16 }}>
          <Text strong style={{ fontSize: 16 }}>
            Growth heatmap: top {heatTables.length} tables
          </Text>
          <div>
            <Text type="secondary">
              Darker cells mean more growth. A dash means the table was not in that month`s top 10.
            </Text>
          </div>
        </div>

        <div className="mgd-scroll">
          <table style={{ borderCollapse: "separate", borderSpacing: 3, width: "100%", minWidth: 900 }}>
            <thead>
              <tr>
                <th
                  style={{
                    textAlign: "left",
                    fontWeight: 500,
                    fontSize: 12,
                    color: token.colorTextSecondary,
                    position: "sticky",
                    left: 0,
                    background: token.colorBgContainer,
                    zIndex: 2,
                    minWidth: 150,
                  }}
                >
                  Table
                </th>
                {months.map((m) => (
                  <th
                    key={m.key}
                    className="mgd-heat-head mgd-num"
                    onClick={() => setSelected(m.key)}
                    style={{
                      fontWeight: m.key === activeKey ? 600 : 500,
                      fontSize: 12,
                      color: m.key === activeKey ? token.colorPrimary : token.colorTextSecondary,
                      padding: "4px 0",
                    }}
                  >
                    {m.label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {heatTables.map((t) => (
                <tr key={t.name}>
                  <td
                    style={{
                      position: "sticky",
                      left: 0,
                      background: token.colorBgContainer,
                      zIndex: 1,
                      fontSize: 13,
                      fontWeight: 500,
                      whiteSpace: "nowrap",
                      paddingRight: 12,
                    }}
                  >
                    <span
                      style={{
                        display: "inline-block",
                        width: 8,
                        height: 8,
                        borderRadius: 2,
                        background: colorOf(t.name),
                        marginRight: 8,
                      }}
                    />
                    {t.name}
                  </td>
                  {months.map((m) => {
                    const hit = m.items.find((x) => x.name === t.name);
                    if (!hit) {
                      return (
                        <td
                          key={m.key}
                          style={{
                            textAlign: "center",
                            color: token.colorTextQuaternary,
                            fontSize: 12,
                            background: token.colorFillQuaternary,
                            borderRadius: 6,
                            height: 34,
                          }}
                        >
                          –
                        </td>
                      );
                    }
                    const intensity = Math.sqrt(hit.growBytes / heatMax);
                    return (
                      <Tooltip key={m.key} title={`${t.name} · ${m.period}: ${fmt(hit.growBytes)}`}>
                        <td
                          className="mgd-heat-cell mgd-num"
                          style={{
                            textAlign: "center",
                            fontSize: 11,
                            height: 34,
                            borderRadius: 6,
                            background: `color-mix(in srgb, ${token.colorPrimary} ${Math.round(
                              12 + intensity * 88
                            )}%, transparent)`,
                            color: intensity > 0.5 ? "#fff" : token.colorText,
                            whiteSpace: "nowrap",
                            padding: "0 4px",
                          }}
                        >
                          {fmt(hit.growBytes)}
                        </td>
                      </Tooltip>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}

// ---------- Helpers ----------

// Gộp các bảng ngoài top-N màu thành "Others" để cột stacked gọn
function groupSegments(items, colorOf) {
  const segs = [];
  let others = 0;
  items.forEach((t) => {
    const color = colorOf(t.name);
    if (color === OTHERS_COLOR) others += t.growBytes;
    else segs.push({ name: t.name, bytes: t.growBytes, color });
  });
  if (others > 0) segs.push({ name: "Others", bytes: others, color: OTHERS_COLOR });
  return segs; // render từ trên xuống: bảng lớn nhất ở trên cùng
}

function DeltaText({ current, previous, prevLabel }) {
  if (!previous) return null;
  const diff = ((current - previous) / previous) * 100;
  const up = diff >= 0;
  return (
    <Text type="secondary" style={{ fontSize: 12 }}>
      <span style={{ color: up ? "#cf1322" : "#389e0d", fontWeight: 600 }}>
        {up ? "▲" : "▼"} {Math.abs(diff).toFixed(0)}%
      </span>{" "}
      vs {prevLabel}
    </Text>
  );
}
