import { useEffect, useMemo, useState } from 'react';
import {
  RedoOutlined,
  PlusOutlined,
  EllipsisOutlined,
  FileExcelOutlined,
  ClearOutlined,
  SearchOutlined,
  FilterOutlined,
  SettingOutlined,
} from '@ant-design/icons';
import { Dropdown, Table, Button, Card, Form, Space, Checkbox, Badge, message } from 'antd';

import { useSelector, useDispatch } from 'react-redux';
import useLanguage from '@/locale/useLanguage';
import { monitor } from '@/redux/monitor/actions';
import { selectListItems } from '@/redux/monitor/selectors';
import { useMonitorContext } from '@/context/monitor';
import { useNavigate } from 'react-router-dom';
import { request } from '@/request';
import { PageHeader } from '@/components/infra';

import { Excel } from 'antd-table-saveas-excel';

const colKey = (c, i) => String(c.key && c.key !== 'hide' ? c.key : c.dataIndex || c.title || i);

function loadHidden(entity) {
  try {
    return JSON.parse(window.localStorage.getItem(`table-cols-${entity}`) || '[]');
  } catch (e) {
    return [];
  }
}

function saveHidden(entity, keys) {
  try {
    window.localStorage.setItem(`table-cols-${entity}`, JSON.stringify(keys));
  } catch (e) {
    // localStorage có thể bị chặn, bỏ qua
  }
}

function AddNewItem({ config, hasCreate = true }) {
  const navigate = useNavigate();
  const { ADD_NEW_ENTITY, entity } = config;

  if (!hasCreate) return null;
  return (
    <Button onClick={() => navigate(`/${entity.toLowerCase()}/create`)} type="primary" icon={<PlusOutlined />}>
      {ADD_NEW_ENTITY}
    </Button>
  );
}

/**
 * Bảng danh sách dùng chung cho các module (thiết bị, lịch sử database...).
 * config: { entity, dataTableColumns, DATATABLE_TITLE, icon?, subtitle?, create? }
 * extra: các thao tác theo dòng (edit, monitor, delete, history, table-name, ping)
 */
export default function DataTable({ config, extra = [], headerAction = [], SearchForm }) {
  const translate = useLanguage();
  const [form] = Form.useForm();
  const { entity, dataTableColumns, create = true, DATATABLE_TITLE, icon, subtitle } = config;

  const { result: listResult, isLoading: listIsLoading } = useSelector(selectListItems);
  const { pagination, items: dataSource } = listResult;
  const { monitorContextAction } = useMonitorContext();
  const { modal, modalCapacity, modalCapacityMulti } = monitorContextAction;

  const [selectedRowKeys, setSelectedRowKeys] = useState([]);
  const [searchValue, setSearchValue] = useState({});
  const [showSearch, setShowSearch] = useState(false);
  const [hidden, setHidden] = useState(() => loadHidden(entity));

  const navigate = useNavigate();
  const dispatch = useDispatch();

  const handleButtonAction = (key) => {
    switch (key) {
      case 'export_excel':
        handelExportExcel();
        break;
      case 'check_capacity':
        modalCapacity.open();
        break;
      case 'check_capacity_multi':
        modalCapacityMulti.open();
        break;
      default:
        break;
    }
  };

  const handlePing = async (record) => {
    const hide = message.loading(`Ping ${record.ip4}...`, 0);
    const res = await request.get({ entity: `${entity}/ping/${record._id}` });
    hide();
    if (res?.result) message.success(`${record.ip4}: ${translate('status_online')}`);
    else message.error(`${record.ip4}: ${translate('status_offline')}`);
  };

  const handleRowAction = (key, record) => {
    switch (key) {
      case 'edit':
        dispatch(monitor.currentAction({ actionType: 'update', data: record }));
        navigate(`/${entity}/update/${record._id}`);
        break;
      case 'monitor':
        dispatch(monitor.currentItem({ data: record }));
        navigate(`/${entity}/monitor/${record.ip4}`);
        break;
      case 'history':
        dispatch(monitor.currentItem({ data: record }));
        navigate(`/${entity}/history/${record._id}`);
        break;
      case 'table-name':
        dispatch(monitor.currentItem({ data: record }));
        navigate(`/${entity}/table-name/${record.tableName}`);
        break;
      case 'delete':
        dispatch(monitor.currentAction({ actionType: 'delete', data: record }));
        modal.open();
        break;
      case 'ping':
        handlePing(record);
        break;
      default:
        break;
    }
  };

  const allColumns = useMemo(
    () => [
      ...dataTableColumns,
      {
        title: '',
        key: 'action',
        fixed: 'right',
        width: 48,
        align: 'center',
        render: (_, record) => (
          <Dropdown
            menu={{ items: extra, onClick: ({ key }) => handleRowAction(key, record) }}
            trigger={['click']}
          >
            <Button type="text" size="small" icon={<EllipsisOutlined />} aria-label={translate('action')} />
          </Dropdown>
        ),
      },
    ],
    [dataTableColumns, extra]
  );

  const toggleable = allColumns.filter((c) => c.key !== 'action' && c.title);
  const tableColumns = allColumns.filter((c, i) => !hidden.includes(colKey(c, i)));

  const toggleColumn = (key, visible) => {
    const next = visible ? hidden.filter((k) => k !== key) : [...hidden, key];
    setHidden(next);
    saveHidden(entity, next);
  };

  const handelExportExcel = () => {
    const columns = tableColumns.filter((element) => element.key != 'hide' && element.key != 'action');
    const excel = new Excel();
    excel
      .addSheet(`${entity}`)
      .addColumns(columns)
      .addDataSource(dataSource, { str2Percent: true })
      .saveAs(`${entity}.xlsx`);
  };

  const handelDataTableLoad = (pagination) => {
    const options = {
      page: pagination.current || 1,
      items: pagination.pageSize || 10,
      ...searchValue,
    };
    dispatch(monitor.list({ entity, options }));
  };

  const onSearch = (fieldsValue) => {
    const options = { page: 1, items: pagination.pageSize || 10, ...fieldsValue };
    setSearchValue(fieldsValue);
    dispatch(monitor.list({ entity, options }));
  };

  const onClear = () => {
    form.resetFields();
    setSearchValue({});
    dispatch(monitor.list({ entity, options: { page: 1, items: pagination.pageSize || 10 } }));
  };

  useEffect(() => {
    dispatch(monitor.list({ entity }));
  }, []);

  const activeFilters = Object.values(searchValue).filter((v) => v !== undefined && v !== '' && v !== null).length;

  const columnMenu = {
    items: toggleable.map((c) => {
      const key = colKey(c, allColumns.indexOf(c));
      return {
        key,
        label: (
          <Checkbox checked={!hidden.includes(key)} onChange={(e) => toggleColumn(key, e.target.checked)}>
            {c.title}
          </Checkbox>
        ),
      };
    }),
  };

  return (
    <>
      <PageHeader
        title={DATATABLE_TITLE}
        icon={icon}
        subtitle={subtitle}
        extra={
          <>
            {SearchForm && (
              <Badge count={activeFilters} size="small">
                <Button
                  icon={<FilterOutlined />}
                  type={showSearch ? 'primary' : 'default'}
                  ghost={showSearch}
                  onClick={() => setShowSearch(!showSearch)}
                >
                  {translate('search_form')}
                </Button>
              </Badge>
            )}
            {headerAction.map((element) => (
              <Button key={element.key} onClick={() => handleButtonAction(element.key)} icon={element.icon}>
                {element.label}
              </Button>
            ))}
            <Button onClick={handelExportExcel} icon={<FileExcelOutlined />}>
              {translate('export_excel')}
            </Button>
            <Dropdown menu={columnMenu} trigger={['click']}>
              <Button icon={<SettingOutlined />} aria-label={translate('columns')}>
                {translate('columns')}
              </Button>
            </Dropdown>
            <Button
              onClick={() => handelDataTableLoad(pagination)}
              icon={<RedoOutlined />}
              aria-label={translate('refresh')}
            />
            <AddNewItem config={config} hasCreate={create} />
          </>
        }
      >
        {SearchForm && showSearch && (
          <Card size="small" style={{ marginTop: 12 }}>
            <Form form={form} layout="vertical" onFinish={onSearch}>
              <SearchForm />
              <div style={{ textAlign: 'right' }}>
                <Space size="small">
                  <Button onClick={onClear} icon={<ClearOutlined />}>
                    {translate('clear')}
                  </Button>
                  <Button type="primary" htmlType="submit" icon={<SearchOutlined />}>
                    {translate('search')}
                  </Button>
                </Space>
              </div>
            </Form>
          </Card>
        )}
      </PageHeader>
      <Table
        className="infra-table"
        size="small"
        rowSelection={{ selectedRowKeys, onChange: setSelectedRowKeys }}
        columns={tableColumns}
        rowKey={(item) => item._id}
        dataSource={dataSource}
        pagination={{ ...pagination, showSizeChanger: true, size: 'small' }}
        loading={listIsLoading}
        onChange={handelDataTableLoad}
        scroll={{ x: 'max-content' }}
      />
    </>
  );
}
