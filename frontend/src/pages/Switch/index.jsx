import { useDispatch } from 'react-redux';
import { ApartmentOutlined } from '@ant-design/icons';
import SwitchDataTableModule from '@/modules/SwitchModule/SwitchDataTableModule';
import useLanguage from '@/locale/useLanguage';
import { monitor } from '@/redux/monitor/actions';
import { deviceBaseColumns, deviceRowActions, lastSeenColumn, toggleColumn } from '@/components/infra';

export default function Switch() {
  const translate = useLanguage();
  const dispatch = useDispatch();
  const entity = 'switch';
  const update = (record, jsonData) => dispatch(monitor.update({ entity, id: record._id, jsonData }));

  const dataTableColumns = [
    ...deviceBaseColumns(translate, 'switch'),
    { title: translate('mac'), dataIndex: 'mac', key: 'mac' },
    lastSeenColumn(translate),
    toggleColumn(translate, 'isReport', 'is_report', (r, v) => update(r, { isReport: v })),
  ];

  const config = {
    entity,
    icon: <ApartmentOutlined />,
    subtitle: translate('switch_list_subtitle'),
    PANEL_TITLE: translate('switch'),
    DATATABLE_TITLE: translate('switch_list'),
    ADD_NEW_ENTITY: translate('add_new_switch'),
    ENTITY_NAME: translate('switch'),
    CREATE_ENTITY: translate('save'),
    UPDATE_ENTITY: translate('update'),
    dataTableColumns,
    searchConfig: { displayLabels: ['ip4'], searchFields: 'ip4' },
    entityDisplayLabels: ['ip4'],
  };

  return <SwitchDataTableModule config={config} extra={deviceRowActions(translate)} />;
}
