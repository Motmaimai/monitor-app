import { useDispatch } from 'react-redux';
import { ClusterOutlined } from '@ant-design/icons';
import HubDataTableModule from '@/modules/HubModule/HubDataTableModule';
import useLanguage from '@/locale/useLanguage';
import { monitor } from '@/redux/monitor/actions';
import { deviceBaseColumns, deviceRowActions, lastSeenColumn, toggleColumn } from '@/components/infra';

export default function Hub() {
  const translate = useLanguage();
  const dispatch = useDispatch();
  const entity = 'hub';
  const update = (record, jsonData) => dispatch(monitor.update({ entity, id: record._id, jsonData }));

  const dataTableColumns = [
    ...deviceBaseColumns(translate, 'hub'),

    lastSeenColumn(translate),
    toggleColumn(translate, 'isReport', 'is_report', (r, v) => update(r, { isReport: v })),
  ];

  const config = {
    entity,
    icon: <ClusterOutlined />,
    subtitle: translate('hub_list_subtitle'),
    PANEL_TITLE: translate('hub'),
    DATATABLE_TITLE: translate('hub_list'),
    ADD_NEW_ENTITY: translate('add_new_hub'),
    ENTITY_NAME: translate('hub'),
    CREATE_ENTITY: translate('save'),
    UPDATE_ENTITY: translate('update'),
    dataTableColumns,
    searchConfig: { displayLabels: ['ip4'], searchFields: 'ip4' },
    entityDisplayLabels: ['ip4'],
  };

  return <HubDataTableModule config={config} extra={deviceRowActions(translate)} />;
}
