import { Button, Card, Col, DatePicker, Form, Row, Table } from 'antd';
import React, { useEffect, useState } from 'react';
import useLanguage from '@/locale/useLanguage';
import { generate as uniqueId } from 'shortid';
import { formatDatetime, formatSizeUnits } from '@/utils/helpers';
import ChartColumn from '@/modules/ChartModule/Column';
import { Excel } from 'antd-table-saveas-excel';
import { useDispatch, useSelector } from 'react-redux';
import { monitor } from '@/redux/monitor/actions';
import { ProTable } from '@ant-design/pro-components';
import { selectListItems } from '@/redux/monitor/selectors';
import AutoCompleteAsync from '@/components/AutoCompleteAsync';
import { FileExcelOutlined } from '@ant-design/icons';

export default function ProcessTable({ config }) {
  const translate = useLanguage();
  const dispatch = useDispatch();

  const entity = 'server-process';
  const { result: listResult, isLoading: listIsLoading } = useSelector(selectListItems);
  const { pagination, items: dataSource } = listResult;
  const [options, setOptions] = useState();
  const [chartData, setChartData] = useState([]);

  const columns = [
    {
      title: translate('ip4'),
      dataIndex: 'ip4',
      key: 'ip4',
    },
    {
      title: translate('created'),
      dataIndex: 'created',
      key: 'created',
      render: (text) => {
        return formatDatetime(text);
      },
    },
    {
      title: translate('cpu'),
      dataIndex: ['cpu', 'currentLoad'],
      key: 'cpu',
      render: (text) => {
        return `${text.toFixed(2)} %`;
      },
    },
    {
      title: translate('memory'),
      dataIndex: 'memory',
      key: 'memory',
      render: (text) => {
        return `${((text.usage / text.total) * 100).toFixed(2)} %`;
      },
    },
    {
      title: translate('disk_c'),
      children: [
        {
          title: translate('capacity'),
          dataIndex: ['disk', '0', '_blocks'],
          key: ['disk', '0', '_blocks'],
          width: 100,
          render: (text) => {
            return formatSizeUnits(text);
          },
        },
        {
          title: translate('usage'),
          dataIndex: ['disk', '0', '_used'],
          key: ['disk', '0', '_used'],
          width: 100,
          render: (text) => {
            return formatSizeUnits(text);
          },
        },
        {
          title: translate('free'),
          dataIndex: ['disk', '0', '_available'],
          key: ['disk', '0', '_available'],
          width: 100,
          render: (text) => {
            return formatSizeUnits(text);
          },
        },
        {
          title: translate('rate_usage'),
          dataIndex: ['disk', '0', '_capacity'],
          key: ['disk', '0', '_capacity'],
          width: 100,
        },
      ],
    },
    {
      title: translate('disk_d'),
      children: [
        {
          title: translate('capacity'),
          dataIndex: ['disk', '1', '_blocks'],
          key: ['disk', '1', '_blocks'],
          width: 100,
          render: (text) => {
            return formatSizeUnits(text);
          },
        },
        {
          title: translate('usage'),
          dataIndex: ['disk', '1', '_used'],
          key: ['disk', '1', '_used'],
          width: 100,
          render: (text) => {
            return formatSizeUnits(text);
          },
        },
        {
          title: translate('free'),
          dataIndex: ['disk', '1', '_available'],
          key: ['disk', '1', '_available'],
          width: 100,
          render: (text) => {
            return formatSizeUnits(text);
          },
        },
        {
          title: translate('rate_usage'),
          dataIndex: ['disk', '1', '_capacity'],
          key: ['disk', '1', '_capacity'],
          width: 100,
        },
      ],
    },
  ];

  const mappingChar = (data) => {
    let array = [];
    data.forEach((element) => {
      array.push(
        {
          name: 'cpu',
          date: formatDatetime(element.created),
          value: parseInt(element.cpu.currentLoad),
        },
        {
          name: 'memory',
          date: formatDatetime(element.created),
          value: parseInt((element.memory.usage / element.memory.total) * 100),
        }
      );
    });
    setChartData(array);
  };

  const handelExportExcel = () => {
    const excel = new Excel();
    excel
      .addSheet('server-process')
      .addColumns(columns)
      .addDataSource(dataSource, {
        str2Percent: true,
      })
      .saveAs('ServerProcess.xlsx');
  };

  const handelDataTableLoad = (pagination) => {
    const option = { ...options, page: pagination.current || 1, items: pagination.pageSize || 10 };
    setOptions(option);
  };

  const onSearch = (value) => {
    const option = { page: pagination.current || 1, items: pagination.pageSize || 10, ...value };
    setOptions(option);
  };

  useEffect(() => {
    const option = {
      page: pagination.current || 1,
      items: pagination.pageSize || 10,
    };
    setOptions(option);
  }, []);

  useEffect(() => {
    mappingChar(dataSource);
  }, [dataSource]);

  useEffect(() => {
    dispatch(monitor.list({ entity, options }));
  }, [options]);

  return (
    <Card
      title={translate('process_server')}
      bordered={false}
      style={{ width: '100%', margin: '10px 0px 10px 0px' }}
    >
      <ChartColumn
        data={chartData}
        xField="date"
        yField="value"
        name={translate('char_column_process_server')}
      />
      <ProTable
        toolbar={{
          search: <SearchForm onSearch={onSearch} />,
        }}
        bordered={true}
        columns={columns}
        dataSource={dataSource}
        request={handelDataTableLoad}
        rowKey="key"
        pagination={{
          ...pagination,
          showSizeChanger: true,
        }}
        filter={false}
        search={false}
        loading={listIsLoading}
        toolBarRender={() => [
          <Button onClick={handelExportExcel} key="excel" icon={<FileExcelOutlined />}>
            {translate('export_excel')}
          </Button>,
        ]}
      />
    </Card>
  );
}

const SearchForm = ({ onSearch }) => {
  const translate = useLanguage();
  const { RangePicker } = DatePicker;
  const onSubmit = (value) => {
    onSearch(value);
  };
  return (
    <Form layout="inline" onFinish={onSubmit}>
      <Form.Item
        label={translate('date')}
        name="created"
        rules={[
          {
            required: true,
            message: 'Please input!',
          },
        ]}
      >
        <RangePicker />
      </Form.Item>
      <Form.Item name="ip4" label={translate('server')}>
        <AutoCompleteAsync
          entity={'server'}
          outputValue="ip4"
          displayLabels={['title', 'ip4']}
          searchFields={['title', 'ip4']}
        />
      </Form.Item>
      <Button type="primary" htmlType="submit">
        {translate('search')}
      </Button>
    </Form>
  );
};
