import { Button, Card, Col, Row, Table } from 'antd';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import useLanguage from '@/locale/useLanguage';
import { generate as uniqueId } from 'shortid';
import { request } from '@/request';
import { formatDatetime, formatPercent, formatSizeUnits } from '@/utils/helpers';
import ChartColumn from '@/modules/ChartModule/Column';
import { FileExcelOutlined, ReloadOutlined } from '@ant-design/icons';
import { Excel } from 'antd-table-saveas-excel';
import { useDispatch, useSelector } from 'react-redux';
import { monitor } from '@/redux/monitor/actions';
import { ProTable } from '@ant-design/pro-components';
import { selectHistoryItems } from '@/redux/monitor/selectors';
import ChartColumnPercent from '@/modules/ChartModule/ColumnPercent';

export default function ProcessTable({ selectedItem }) {
  const translate = useLanguage();
  const dispatch = useDispatch();

  const entity = 'server-process';
  const { result: listResult, isLoading: listIsLoading } = useSelector(selectHistoryItems);
  const { pagination, items: dataSource } = listResult;
  const [options, setOptions] = useState();
  const [chartData, setChartData] = useState([]);
  const [chartPercentData, setChartPercentData] = useState([]);

  const columns = [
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
        return formatPercent(text);
      },
    },
    {
      title: translate('memory'),
      dataIndex: 'memory',
      key: 'memory',
      render: (text) => {
        return formatPercent((text.usage / text.total) * 100);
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
    let arrayPercent = [];
    data.forEach((element) => {
      array.push(
        {
          name: 'cpu',
          date: formatDatetime(element.created),
          value: parseInt(element.cpu?.currentLoad),
        },
        {
          name: 'memory',
          date: formatDatetime(element.created),
          value: parseInt((element.memory?.usage / element.memory?.total) * 100),
        }
      );

      arrayPercent.push(
        {
          name: 'DISK C',
          date: formatDatetime(element.created),
          value: parseInt(element.disk[0]._capacity.replace('%')),
        },
        {
          name: 'DISK D',
          date: formatDatetime(element.created),
          value: parseInt(element.disk[1]._capacity.replace('%')),
        }
      );
    });
    setChartPercentData(arrayPercent);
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

  useEffect(() => {
    const option = {
      page: pagination.current || 1,
      items: pagination.pageSize || 10,
      ip4: selectedItem.ip4,
    };
    setOptions(option);
  }, [selectedItem]);

  useEffect(() => {
    mappingChar(dataSource);
  }, [dataSource]);

  useEffect(() => {
    if (options != undefined) {
      dispatch(monitor.history({ entity, options }));
    }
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
      <ChartColumnPercent
        data={chartPercentData}
        xField="date"
        yField="value"
        colorField="name"
        name={translate('char_column_process_server')}
      />
      <ProTable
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
