import { useDispatch } from 'react-redux';
import { ThunderboltOutlined } from '@ant-design/icons';
import UpsDataTableModule from '@/modules/UpsModule/UpsDataTableModule';
import useLanguage from '@/locale/useLanguage';
import { monitor } from '@/redux/monitor/actions';
import { deviceBaseColumns, deviceRowActions, lastSeenColumn, toggleColumn } from '@/components/infra';

export default function Ups() {
  const translate = useLanguage();
  const dispatch = useDispatch();
  const entity = 'ups';
  const update = (record, jsonData) => dispatch(monitor.update({ entity, id: record._id, jsonData }));

  const dataTableColumns = [
    ...deviceBaseColumns(translate, 'ups'),
    { title: translate('model'), dataIndex: 'model', key: 'model' },
    { title: translate('mac'), dataIndex: 'mac', key: 'mac' },
    lastSeenColumn(translate),
    toggleColumn(translate, 'isReport', 'is_report', (r, v) => update(r, { isReport: v })),
  ];

  const config = {
    entity,
    icon: <ThunderboltOutlined />,
    subtitle: translate('ups_list_subtitle'),
    PANEL_TITLE: translate('ups'),
    DATATABLE_TITLE: translate('ups_list'),
    ADD_NEW_ENTITY: translate('add_new_ups'),
    ENTITY_NAME: translate('ups'),
    CREATE_ENTITY: translate('save'),
    UPDATE_ENTITY: translate('update'),
    dataTableColumns,
    searchConfig: { displayLabels: ['ip4'], searchFields: 'ip4' },
    entityDisplayLabels: ['ip4'],
  };

  return <UpsDataTableModule config={config} extra={deviceRowActions(translate)} />;
}
