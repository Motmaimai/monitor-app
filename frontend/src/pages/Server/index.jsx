import { useEffect, useState } from 'react';
import { Typography } from 'antd';
import { CloudServerOutlined } from '@ant-design/icons';
import { useDispatch } from 'react-redux';
import ServerDataTableModule from '@/modules/ServerModule/ServerDataTableModule';
import useLanguage from '@/locale/useLanguage';
import { monitor } from '@/redux/monitor/actions';
import { request } from '@/request';
import { formatDatetime } from '@/utils/helpers';
import { diskPercent, isLocalDisk, memPercent } from '@/utils/serverHealth';
import { Meter } from '@/modules/OverviewModule/components/TopServers';
import {
  deviceBaseColumns,
  deviceRowActions,
  lastSeenColumn,
  timeAgo,
  toggleColumn,
} from '@/components/infra';

const { Text } = Typography;

/** Bản ghi tài nguyên mới nhất của mọi server (1 request) để hiện CPU/RAM/Disk trong danh sách. */
function useLatestProcess() {
  const [byIp, setByIp] = useState({});
  useEffect(() => {
    request.get({ entity: 'server/processAll' }).then((res) => {
      if (!res?.success || !Array.isArray(res.result)) return;
      const map = {};
      res.result.forEach((r) => {
        map[r.ip4] = r.process;
      });
      setByIp(map);
    });
  }, []);
  return byIp;
}

export default function Server() {
  const translate = useLanguage();
  const dispatch = useDispatch();
  const entity = 'server';
  const latest = useLatestProcess();

  const update = (record, jsonData) => dispatch(monitor.update({ entity, id: record._id, jsonData }));
  const proc = (r) => latest[r.ip4];

  const dataTableColumns = [
    ...deviceBaseColumns(translate, 'server'),
    {
      title: translate('hostname'),
      dataIndex: 'hostname',
      key: 'hostname',
      render: (v, r) => v || proc(r)?.hostname || <Text type="secondary">-</Text>,
    },
    {
      title: 'OS',
      key: 'os',
      render: (_, r) =>
        r.os?.distro ? (
          <Text className="infra-ellipsis" style={{ maxWidth: 200, display: 'inline-block' }} title={r.os.distro}>
            {r.os.distro}
          </Text>
        ) : (
          <Text type="secondary">-</Text>
        ),
    },
    {
      title: 'CPU',
      key: 'cpu',
      render: (_, r) => (proc(r) ? <Meter value={proc(r).cpu?.currentLoad} /> : <Text type="secondary">-</Text>),
    },
    {
      title: 'RAM',
      key: 'ram',
      render: (_, r) => (proc(r) ? <Meter value={memPercent(proc(r))} /> : <Text type="secondary">-</Text>),
    },
    {
      title: translate('fullest_disk'),
      key: 'disk',
      render: (_, r) => {
        const disks = (proc(r)?.disk || []).filter(isLocalDisk);
        if (!disks.length) return <Text type="secondary">-</Text>;
        const worst = disks.reduce((w, d) => (diskPercent(d) > diskPercent(w) ? d : w));
        return (
          <span style={{ display: 'inline-flex', gap: 6, alignItems: 'center' }}>
            <Text type="secondary">{worst._mounted}</Text>
            <Meter value={diskPercent(worst)} />
          </span>
        );
      },
    },
    {
      title: translate('last_report'),
      key: 'last_report',
      render: (_, r) =>
        proc(r)?.created ? (
          <span title={formatDatetime(proc(r).created)}>{timeAgo(proc(r).created)}</span>
        ) : (
          <Text type="secondary">-</Text>
        ),
    },
    lastSeenColumn(translate),
    { title: translate('mac'), dataIndex: 'mac', key: 'mac' },
    toggleColumn(translate, 'isHost', 'is_host', (r, v) => update(r, { isHost: v })),
    toggleColumn(translate, 'isReport', 'is_report', (r, v) => update(r, { isReport: v })),
  ];

  const config = {
    entity,
    icon: <CloudServerOutlined />,
    subtitle: translate('server_list_subtitle'),
    PANEL_TITLE: translate('server'),
    DATATABLE_TITLE: translate('server_list'),
    ADD_NEW_ENTITY: translate('add_new_server'),
    ENTITY_NAME: translate('server'),
    CREATE_ENTITY: translate('save'),
    UPDATE_ENTITY: translate('update'),
    dataTableColumns,
    searchConfig: { displayLabels: ['ip4'], searchFields: 'ip4' },
    entityDisplayLabels: ['ip4'],
  };

  return <ServerDataTableModule config={config} extra={deviceRowActions(translate)} />;
}
