import { Button, Card, Col, DatePicker, Form, Row, Select, Table, Tag } from 'antd';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import useLanguage from '@/locale/useLanguage';
import { generate as uniqueId } from 'shortid';
import {
  formatDate,
  formatDatetime,
  formatPercent,
  formatSizeUnits,
  formatTime,
} from '@/utils/helpers';
import ChartColumn from '@/modules/ChartModule/Column';
import { FileExcelOutlined, ReloadOutlined } from '@ant-design/icons';
import { Excel } from 'antd-table-saveas-excel';
import { useDispatch, useSelector } from 'react-redux';
import { monitor } from '@/redux/monitor/actions';
import { ProTable } from '@ant-design/pro-components';
import { selectHistoryItems } from '@/redux/monitor/selectors';
import ChartLine from '@/modules/ChartModule/Line';
import { isArray } from '@ant-design/plots/es/core/utils';

export default function ProcessTable({ selectedItem }) {
  const translate = useLanguage();
  const dispatch = useDispatch();

  const entity = 'server-process';
  const { result: listResult, isLoading: listIsLoading } = useSelector(selectHistoryItems);
  const { pagination, items: dataSource } = listResult;
  const [options, setOptions] = useState();
  const [chartData, setChartData] = useState([]);
  const [chartDiskD, setChartDiskD] = useState([]);
  const [chartDiskC, setChartDiskC] = useState([]);
  const [chartLineHtml, setChartLineHtml] = useState([]);
  const [chartLineData, setChartLineData] = useState([]);

  const [disks, setDisks] = useState([]);
  const [columns, setColumns] = useState([]);

  const defaultColumns = [
    {
      title: translate('date'),
      dataIndex: 'created',
      key: 'created',
      render: (text) => {
        return formatDate(text);
      },
    },
    {
      title: translate('time'),
      dataIndex: 'created',
      key: 'created',
      render: (text) => {
        return formatTime(text);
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
  ];

  const mappingChar = (data) => {
    let array = [];
    let arrayDisk = [];
    let arrayDiskD = [];
    let arrayDiskC = [];
    data.forEach((element, index) => {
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

      if (isArray(element.disk)) {
        let disks = element.disk;

        disks.forEach((disk, i) => {
          if (index === 0) {
            arrayDisk[i] = [];
          }
          arrayDisk[i].push({
            date: formatDatetime(element.created),
            value: parseInt(disk._capacity.replace('%')),
          });
        });
      }

      arrayDiskC.push({
        date: formatDatetime(element.created),
        value: parseInt(element.disk[0]._capacity.replace('%')),
      });
      arrayDiskD.push({
        date: formatDatetime(element.created),
        value: parseInt(element.disk[1]._capacity.replace('%')),
      });
    });
    setChartLineData(arrayDisk);

    setChartDiskD(arrayDiskD);
    setChartDiskC(arrayDiskC);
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
    const option = {
      ...options,
      page: pagination.current || 1,
      items: pagination.pageSize || 10,
      ip4: selectedItem.ip4,
    };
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
    let disks = [];

    dataSource.forEach((x) => {
      let a = 0;
      let b = 0;
      x.disk?.forEach((o) => {
        if (o._filesystem === 'Local Fixed Disk') {
          a = a + 1;
        }
      });
      if (a > b) {
        b = a;
        disks = x.disk;
      }
    });

    let array = [];
    disks.forEach((o, index) => {
      if (o._filesystem == 'Local Fixed Disk') {
        array.push({
          title: translate(o._mounted.toLowerCase().replace(':', '')),
          children: [
            {
              title: translate('capacity'),
              dataIndex: ['disk', `${index}`, '_blocks'],
              key: ['disk', `${index}`, '_blocks'],
              width: 100,
              render: (text) => {
                return formatSizeUnits(text);
              },
            },
            {
              title: translate('usage'),
              dataIndex: ['disk', `${index}`, '_used'],
              key: ['disk', `${index}`, '_used'],
              width: 100,
              render: (text) => {
                return formatSizeUnits(text);
              },
            },
            {
              title: translate('free'),
              dataIndex: ['disk', `${index}`, '_available'],
              key: ['disk', `${index}`, '_available'],
              width: 100,
              render: (text) => {
                return formatSizeUnits(text);
              },
            },
            {
              title: translate('rate_usage'),
              dataIndex: ['disk', `${index}`, '_capacity'],
              key: ['disk', `${index}`, '_capacity'],
              width: 100,
            },
            {
              title: translate('status'),
              dataIndex: 'status',
              key: 'status',
              width: 100,
              render: (_, record, i) => {
                let status = 'up';
                let after = record;
                let between = 0;
                if (i < dataSource.length - 1) {
                  let before = dataSource[i + 1];
                  if (after.disk[index]._used < before.disk[index]._used) {
                    status = 'down';
                  }
                  between = after.disk[index]._used - before.disk[index]._used;
                }

                return status === 'up' ? (
                  <Tag color="green">up {formatSizeUnits(Math.abs(between))}</Tag>
                ) : (
                  <Tag color="red">down {formatSizeUnits(Math.abs(between))}</Tag>
                );
              },
            },
          ],
        });
      }
    });
    setDisks(array);
    mappingChar(dataSource);
  }, [dataSource]);

  const onSearch = (value) => {
    const option = {
      page: pagination.current || 1,
      items: pagination.pageSize || 10,
      ...value,
      ip4: selectedItem.ip4,
    };
    setOptions(option);
  };

  useEffect(() => {
    if (disks.length > 0) {
      setColumns([...defaultColumns, ...disks]);
    }
  }, [disks]);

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
      {chartLineData.map((line, index) => (
        <ChartLine
          key={index}
          name={translate(`char_disk_${index + 1}`)}
          data={line}
          xField="date"
          yField="value"
        />
      ))}
      <SearchForm onSearch={onSearch} />
      <ProTable
        bordered={true}
        columns={columns}
        dataSource={dataSource}
        request={handelDataTableLoad}
        rowKey="key"
        pagination={{
          ...pagination,
          pageSizeOptions: ['10', '50', '100', '1000'],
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
    <Card title={translate('search_form')} bordered={false} style={{ width: '100%' }}>
      <Form layout="inline" onFinish={onSubmit}>
        <Form.Item label={translate('date')} name="created">
          <RangePicker />
        </Form.Item>
        <Form.Item label={translate('time')} name="time" defaultValue="8">
          <Select
            defaultValue="8"
            style={{
              width: 120,
            }}
            onChange={() => {}}
            options={time}
          />
        </Form.Item>
        <Button type="primary" htmlType="submit">
          {translate('search')}
        </Button>
      </Form>
    </Card>
  );
};
const time = [
  {
    value: '8',
    label: '08h00',
  },
  {
    value: '9',
    label: '09h00',
  },
  {
    value: '10',
    label: '10h00',
  },
  {
    value: '11',
    label: '11h00',
  },
  {
    value: '12',
    label: '12h00',
  },
  {
    value: '13',
    label: '13h00',
  },
  {
    value: '14',
    label: '14h00',
  },
  {
    value: '15',
    label: '15h00',
  },
  {
    value: '16',
    label: '16h00',
  },
  {
    value: '17',
    label: '17h00',
  },
  {
    value: '18',
    label: '18h00',
  },
  {
    value: '19',
    label: '19h00',
  },
  {
    value: '20',
    label: '20h00',
  },
  {
    value: '21',
    label: '21h00',
  },
  {
    value: '22',
    label: '22h00',
  },
  {
    value: '23',
    label: '23h00',
  },
];
