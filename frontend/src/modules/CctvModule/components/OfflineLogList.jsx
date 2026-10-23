import { formatDatetime } from '@/utils/helpers';
import { Card, Table, Tabs, Tag, Tooltip } from 'antd';
import { useMemo } from 'react';

const WEEKDAY = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'];
const dayKey = (d) => {
  const x = new Date(d);
  return `${x.getFullYear()}-${x.getMonth()}-${x.getDate()}`;
};

/** Số sự cố mỗi ngày trong 7 ngày gần nhất (kể cả ngày 0 sự cố) */
function DayBars({ logs }) {
  const days = useMemo(() => {
    const counts = {};
    logs.forEach((l) => {
      const k = dayKey(l.created);
      counts[k] = (counts[k] || 0) + 1;
    });
    const out = [];
    for (let i = 6; i >= 0; i -= 1) {
      const d = new Date();
      d.setHours(0, 0, 0, 0);
      d.setDate(d.getDate() - i);
      out.push({ date: d, count: counts[dayKey(d)] || 0, today: i === 0 });
    }
    return out;
  }, [logs]);

  const max = Math.max(1, ...days.map((d) => d.count));

  return (
    <div style={{ marginBottom: 12 }}>
      <div className="day-bars">
        {days.map((d) => (
          <Tooltip key={d.date.getTime()} title={`${d.date.toLocaleDateString('vi-VN')}: ${d.count} sự cố`}>
            <div className="day-bar">
              <span className="num">{d.count || ''}</span>
              <div className={`bar ${d.count ? '' : 'zero'}`} style={{ height: `${(d.count / max) * 70}px` }} />
            </div>
          </Tooltip>
        ))}
      </div>
      <div className="day-labels">
        {days.map((d) => (
          <span key={d.date.getTime()} className={d.today ? 'today' : ''}>
            {d.today ? 'Hôm nay' : `${WEEKDAY[d.date.getDay()]} ${d.date.getDate()}`}
          </span>
        ))}
      </div>
    </div>
  );
}

export function OfflineLogList({ logs = [], nvrNameByIp = {}, activeChannelKeys = new Set() }) {
  // Gom theo camera: camera nào chập chờn nhiều nhất
  const byCamera = useMemo(() => {
    const map = {};
    logs.forEach((l) => {
      const k = `${l.nvrIp}#${l.channelId}`;
      if (!map[k]) {
        map[k] = { key: k, channelName: l.channelName, channelIp: l.channelIp, nvrIp: l.nvrIp, count: 0, last: l.created };
      }
      map[k].count += 1;
      if (new Date(l.created) > new Date(map[k].last)) map[k].last = l.created;
    });
    return Object.values(map).sort((a, b) => b.count - a.count || new Date(b.last) - new Date(a.last));
  }, [logs]);

  const timeline = useMemo(
    () => [...logs].sort((a, b) => new Date(b.created) - new Date(a.created)),
    [logs],
  );

  const cameraColumns = [
    {
      title: 'Camera',
      dataIndex: 'channelName',
      render: (v, r) => (
        <>
          <div style={{ fontWeight: 600 }}>
            {v}{' '}
            {activeChannelKeys.has(r.key) && <Tag color="red">Đang offline</Tag>}
          </div>
          <div className="alert-meta">
            {r.channelIp} · {nvrNameByIp[r.nvrIp] || r.nvrIp}
          </div>
        </>
      ),
    },
    {
      title: 'Số lần',
      dataIndex: 'count',
      width: 80,
      align: 'center',
      render: (v) => <Tag color={v >= 5 ? 'red' : v >= 2 ? 'orange' : 'default'}>{v}</Tag>,
    },
    { title: 'Gần nhất', dataIndex: 'last', width: 110, render: (v) => formatDatetime(v) },
  ];

  const timelineColumns = [
    { title: 'Thời điểm', dataIndex: 'created', width: 110, render: (v) => formatDatetime(v) },
    {
      title: 'Camera',
      dataIndex: 'channelName',
      render: (v, r) => (
        <>
          <div>{v}</div>
          <div className="alert-meta">
            {r.channelIp} · {nvrNameByIp[r.nvrIp] || r.nvrIp}
          </div>
        </>
      ),
    },
  ];

  return (
    <Card title="Sự cố 7 ngày qua" bodyStyle={{ paddingTop: 12 }}>
      <DayBars logs={logs} />
      <Tabs
        size="small"
        items={[
          {
            key: 'camera',
            label: `Theo camera (${byCamera.length})`,
            children: (
              <Table
                size="small"
                rowKey="key"
                columns={cameraColumns}
                dataSource={byCamera}
                pagination={{ pageSize: 6, size: 'small', hideOnSinglePage: true }}
                locale={{ emptyText: 'Không có sự cố trong 7 ngày' }}
              />
            ),
          },
          {
            key: 'timeline',
            label: `Dòng thời gian (${logs.length})`,
            children: (
              <Table
                size="small"
                rowKey={(r) => r._id}
                columns={timelineColumns}
                dataSource={timeline}
                pagination={{ pageSize: 6, size: 'small', hideOnSinglePage: true }}
                locale={{ emptyText: 'Không có sự cố trong 7 ngày' }}
              />
            ),
          },
        ]}
      />
    </Card>
  );
}
