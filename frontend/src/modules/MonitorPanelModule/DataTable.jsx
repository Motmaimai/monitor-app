import { useEffect, useState } from 'react';
import {
  EditOutlined,
  DeleteOutlined,
  FilePdfOutlined,
  RedoOutlined,
  PlusOutlined,
  EllipsisOutlined,
  FileExcelOutlined,
  ClearOutlined,
  SearchOutlined,
} from '@ant-design/icons';
import { Descriptions, Dropdown, Table, Button, Card, Form, Space } from 'antd';
import { PageHeader } from '@ant-design/pro-layout';

import { useSelector, useDispatch } from 'react-redux';
import useLanguage from '@/locale/useLanguage';
import { monitor } from '@/redux/monitor/actions';
import { selectListItems } from '@/redux/monitor/selectors';
import { useMonitorContext } from '@/context/monitor';
import { generate as uniqueId } from 'shortid';
import { useNavigate } from 'react-router-dom';

import useResponsiveTable from '@/hooks/useResponsiveTable';
import { Excel } from 'antd-table-saveas-excel';

function AddNewItem({ config, hasCreate = true }) {
  const navigate = useNavigate();
  const { ADD_NEW_ENTITY, entity } = config;

  const handleClick = () => {
    navigate(`/${entity.toLowerCase()}/create`);
  };

  if (hasCreate)
    return (
      <Button onClick={handleClick} type="primary" icon={<PlusOutlined />}>
        {ADD_NEW_ENTITY}
      </Button>
    );
  else return null;
}

export default function DataTable({ config, extra = [], headerAction = [], SearchForm }) {
  const translate = useLanguage();
  const [form] = Form.useForm();
  let { entity, dataTableColumns, create = true } = config;
  const { DATATABLE_TITLE } = config;

  const { result: listResult, isLoading: listIsLoading } = useSelector(selectListItems);
  const { pagination, items: dataSource } = listResult;
  const { monitorContextAction } = useMonitorContext();

  const [selectedRowKeys, setSelectedRowKeys] = useState([]);
  const [selectedRowItems, setSelectedRowItems] = useState([]);
  const [searchValue, setSearchValue] = useState({});

  const { modal, modalCapacity, modalCapacityMulti } = monitorContextAction;
  const items = [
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
    ...extra,
    {
      type: 'divider',
    },
    {
      label: translate('delete'),
      key: 'delete',
      icon: <DeleteOutlined />,
    },
  ];

  const buttons = [
    {
      label: translate('export_excel'),
      key: 'export_excel',
      icon: <FileExcelOutlined />,
    },
    ...headerAction,
  ];

  const navigate = useNavigate();

  const buttonActions = () => {
    let actions = [];
    buttons.forEach((element) => {
      actions.push(
        <Button
          onClick={() => {
            handleButtonAction(element.key);
          }}
          key={`${uniqueId()}`}
          icon={element.icon}
        >
          {element.label}
        </Button>
      );
    });
    actions.push(
      <Button onClick={handelDataTableLoad} key={`${uniqueId()}`} icon={<RedoOutlined />}>
        {translate('refresh')}
      </Button>,
      <AddNewItem config={config} key={`${uniqueId()}`} hasCreate={create} />
    );
    return actions;
  };

  const handleButtonAction = (key) => {
    switch (key) {
      case 'export_excel':
        handelExportExcel();
        break;
      case 'check_capacity':
        handleCheckCapacity();
        break;
      case 'check_capacity_multi':
        handleCheckCapacityMulti();
        break;
    }
  };

  const handleCheckCapacity = () => {
    modalCapacity.open();
  };

  const handleCheckCapacityMulti = () => {
    modalCapacityMulti.open();
  };

  const handleEdit = (record) => {
    dispatch(monitor.currentAction({ actionType: 'update', data: record }));
    navigate(`/${entity}/update/${record._id}`);
  };

  const handleMonitor = (record) => {
    dispatch(monitor.currentItem({ data: record }));
    navigate(`/${entity}/monitor/${record.ip4}`);
  };

  const handleHistory = (record) => {
    dispatch(monitor.currentItem({ data: record }));
    navigate(`/${entity}/history/${record._id}`);
  };

  const handleDelete = (record) => {
    dispatch(monitor.currentAction({ actionType: 'delete', data: record }));
    modal.open();
  };

  const handelExportExcel = () => {
    let columns = tableColumns.filter(function (element) {
      return element.key != 'hide' && element.key != 'action';
    });

    const excel = new Excel();
    excel
      .addSheet(`${entity}`)
      .addColumns(columns)
      .addDataSource(dataSource, {
        str2Percent: true,
      })
      .saveAs(`${entity}.xlsx`);
  };

  dataTableColumns = [
    ...dataTableColumns,
    {
      title: translate('action'),
      key: 'action',
      render: (_, record) => (
        <Dropdown
          menu={{
            items,
            onClick: ({ key }) => {
              switch (key) {
                case 'edit':
                  handleEdit(record);
                  break;
                case 'monitor':
                  handleMonitor(record);
                  break;
                case 'delete':
                  handleDelete(record);
                  break;
                case 'history':
                  handleHistory(record);
                  break;
                default:
                  break;
              }
            },
          }}
          trigger={['click']}
        >
          <EllipsisOutlined
            style={{ cursor: 'pointer', fontSize: '24px' }}
            onClick={(e) => e.preventDefault()}
          />
        </Dropdown>
      ),
    },
  ];

  const dispatch = useDispatch();

  const handelDataTableLoad = (pagination) => {
    const options = {
      page: pagination.current || 1,
      items: pagination.pageSize || 10,
      ...searchValue,
    };
    dispatch(monitor.list({ entity, options }));
  };

  const handelSelectedRow = () => {
    console.log(selectedRowKeys);
  };

  const onSelectChange = (newSelectedRowKeys, selectedRows) => {
    setSelectedRowItems(selectedRows);
    setSelectedRowKeys(newSelectedRowKeys);
  };

  const onSearch = (fieldsValue) => {
    const options = { page: 1, items: 10, ...fieldsValue, ...searchValue };
    setSearchValue(fieldsValue);
    dispatch(monitor.list({ entity, options }));
  };

  const rowSelection = {
    selectedRowKeys,
    onChange: onSelectChange,
  };

  const dispatcher = () => {
    dispatch(monitor.list({ entity }));
  };

  useEffect(() => {
    const controller = new AbortController();
    dispatcher();
    return () => {
      controller.abort();
    };
  }, []);

  const { expandedRowData, tableColumns, tableHeader } = useResponsiveTable(
    dataTableColumns,
    items
  );

  return (
    <>
      <div ref={tableHeader}>
        <PageHeader
          title={DATATABLE_TITLE}
          ghost={true}
          extra={buttonActions()}
          style={{
            padding: '20px 0px',
          }}
        >
          <Card title={translate('search_form')} bordered={true}>
            <Form form={form} layout="vertical" onFinish={onSearch}>
              <SearchForm />
              <div style={{ textAlign: 'right' }}>
                <Space size="small">
                  <Button
                    onClick={() => {
                      form.resetFields();
                    }}
                    icon={<ClearOutlined />}
                  >
                    {translate('clear')}
                  </Button>
                  <Button type="primary" htmlType="submit" icon={<SearchOutlined />}>
                    {translate('search')}
                  </Button>
                </Space>
              </div>
            </Form>
          </Card>
        </PageHeader>
      </div>
      <Table
        bordered={true}
        rowSelection={rowSelection}
        columns={tableColumns}
        rowKey={(item) => item._id}
        dataSource={dataSource}
        pagination={pagination}
        loading={listIsLoading}
        onChange={handelDataTableLoad}
        expandable={
          expandedRowData.length
            ? {
                expandedRowRender: (record) => (
                  <Descriptions title="" bordered column={1}>
                    {expandedRowData.map((item, index) => {
                      return (
                        <Descriptions.Item key={index} label={item.title}>
                          {item.render?.(record[item.dataIndex])?.children
                            ? item.render?.(record[item.dataIndex])?.children
                            : item.render?.(record[item.dataIndex])
                            ? item.render?.(record[item.dataIndex])
                            : Array.isArray(item.dataIndex)
                            ? record[item.dataIndex[0]]?.[item.dataIndex[1]]
                            : record[item.dataIndex]}
                        </Descriptions.Item>
                      );
                    })}
                  </Descriptions>
                ),
              }
            : null
        }
      />
    </>
  );
}
