import TableHistoryDataTableModule from '@/modules/TableHistoryModule/TableHistoryDataTableModule';
import useLanguage from '@/locale/useLanguage';
import {
  CheckSquareOutlined,
  DeleteOutlined,
  EditOutlined,
  FileExcelOutlined,
  FilePdfOutlined,
  HistoryOutlined,
} from '@ant-design/icons';
import { formatSizeUnits } from '@/utils/helpers';
export default function TableHistory() {
  const translate = useLanguage();

  const searchConfig = {
    displayLabels: ['ip4'],
    searchFields: 'ip4',
  };
  const entityDisplayLabels = ['ip4'];
  const dataTableColumns = [
    {
      title: translate('dateCheck'),
      dataIndex: 'dateCheck',
    },

    {
      title: translate('fileCheck'),
      dataIndex: 'fileCheck',
    },
    {
      title: translate('name'),
      dataIndex: 'name',
    },
    {
      title: translate('numberRow'),
      dataIndex: 'numberRow',
      key: 'numberRow',
      render: (text) => {
        return text.toFixed(0);
      },
    },
    {
      title: translate('totalSpace'),
      dataIndex: 'totalSpace',
      key: 'totalSpace',
      render: (text) => {
        return formatSizeUnits(text * 1024);
      },
    },
    {
      title: translate('usedSpace'),
      dataIndex: 'usedSpace',
      key: 'usedSpace',
      render: (text) => {
        return formatSizeUnits(text * 1024);
      },
    },
  ];
  const headerAction = [
    {
      label: translate('check_capacity_multi'),
      key: 'check_capacity_multi',
      icon: <CheckSquareOutlined />,
    },
    {
      label: translate('check_capacity'),
      key: 'check_capacity',
      icon: <FileExcelOutlined />,
    },
  ];
  const entity = 'table-history';
  const Labels = {
    PANEL_TITLE: translate('table_history'),
    DATATABLE_TITLE: translate('table_history_list'),
    ADD_NEW_ENTITY: translate('add_new_table_history'),
    ENTITY_NAME: translate('table_history'),
    CREATE_ENTITY: translate('save'),
    UPDATE_ENTITY: translate('update'),
  };

  const configPage = {
    entity,
    ...Labels,
  };

  const config = {
    ...configPage,
    dataTableColumns,
    searchConfig,
    entityDisplayLabels,
  };

  const extra = [
    {
      label: translate('edit'),
      key: 'edit',
      icon: <EditOutlined />,
    },
    {
      label: translate('monitor'),
      key: 'monitor',
      icon: <FilePdfOutlined />,
    },
    {
      type: 'divider',
    },
    {
      label: translate('delete'),
      key: 'delete',
      icon: <DeleteOutlined />,
    },
  ];
  return <TableHistoryDataTableModule config={config} headerAction={headerAction} extra={extra} />;
}
