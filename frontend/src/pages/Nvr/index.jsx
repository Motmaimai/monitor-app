import { useDispatch } from 'react-redux';
import { VideoCameraOutlined } from '@ant-design/icons';
import NvrDataTableModule from '@/modules/NvrModule/NvrDataTableModule';
import useLanguage from '@/locale/useLanguage';
import { monitor } from '@/redux/monitor/actions';
import { deviceBaseColumns, deviceRowActions, lastSeenColumn, toggleColumn } from '@/components/infra';
import { useEffect, useState } from 'react';
import { Tag } from 'antd';
import { request } from '@/request';

export default function Nvr() {
  const translate = useLanguage();
  const dispatch = useDispatch();
  const entity = 'nvr';
  const update = (record, jsonData) => dispatch(monitor.update({ entity, id: record._id, jsonData }));
  // Số kênh camera đang offline theo từng NVR (1 request cho cả danh sách)
  const [offline, setOffline] = useState({});
  useEffect(() => {
    request.get({ entity: 'nvr/stateAllChannelOff' }).then((res) => {
      if (!Array.isArray(res?.result)) return;
      const map = {};
      res.result.forEach((s) => {
        map[s.nvrIp] = (map[s.nvrIp] || 0) + 1;
      });
      setOffline(map);
    });
  }, []);
  const dataTableColumns = [
    ...deviceBaseColumns(translate, 'nvr'),
    {
      title: translate('offline_channels'),
      key: 'offline_channels',
      align: 'center',
      render: (_, r) =>
        offline[r.ip4] ? <Tag color="red">{offline[r.ip4]}</Tag> : <Tag color="green">0</Tag>,
    },
    lastSeenColumn(translate),
    toggleColumn(translate, 'isReport', 'is_report', (r, v) => update(r, { isReport: v })),
  ];

  const config = {
    entity,
    icon: <VideoCameraOutlined />,
    subtitle: translate('nvr_list_subtitle'),
    PANEL_TITLE: translate('nvr'),
    DATATABLE_TITLE: translate('nvr_list'),
    ADD_NEW_ENTITY: translate('add_new_nvr'),
    ENTITY_NAME: translate('nvr'),
    CREATE_ENTITY: translate('save'),
    UPDATE_ENTITY: translate('update'),
    dataTableColumns,
    searchConfig: { displayLabels: ['ip4'], searchFields: 'ip4' },
    entityDisplayLabels: ['ip4'],
  };

  return <NvrDataTableModule config={config} extra={deviceRowActions(translate)} />;
}
