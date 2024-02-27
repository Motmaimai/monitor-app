import { Button, Card, Col, Row, Table } from 'antd';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import useLanguage from '@/locale/useLanguage';
import { generate as uniqueId } from 'shortid';
import { request } from '@/request';
import { formatDatetime, formatSizeUnits } from '@/utils/helpers';
import ChartColumn from '@/modules/ChartModule/Column';
import { PageHeader } from '@ant-design/pro-layout';
import { FileExcelOutlined, ReloadOutlined } from '@ant-design/icons';
import { Excel } from 'antd-table-saveas-excel';

export default function ProcessTable({ selectedItem }) {
  const translate = useLanguage();
  const [dataSource, setDataSource] = useState([]);
  const [pagination, setPagination] = useState([]);
  const [optionList, setOptionList] = useState();
  const [loading, setLoading] = useState(true);
  const [chartData, setChartData] = useState([]);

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
      dataIndex: 'cpu',
      key: 'cpu',
      render: (text) => {
        return `${text} %`;
      },
    },
    {
      title: translate('memory'),
      dataIndex: 'memory',
      key: 'memory',
      render: (text) => {
        return `${text} %`;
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
          value: element.cpu,
        },
        {
          name: 'memory',
          date: formatDatetime(element.created),
          value: element.memory,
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
  const handelDataTableLoad = useCallback((pagination) => {
    const options = { page: pagination.current || 1, items: pagination.pageSize || 10 };
    setOptionList(options);
  }, []);

  const handShowSizeChange = (page, pageSize) => {
    const options = { ...optionList, page: page, items: pageSize };
    setOptionList(options);
  };

  const dispatcher = (options = null) => {
    let entity = 'server-process';
    let url = `${entity}/filterIp/${selectedItem?._id}`;

    request.get({ entity: url, options: options }).then((response) => {
      setPagination({
        pageSize: options?.items || 10,
        total: response.pagination.count,
        current: response.pagination.page,
      });
      setDataSource(response.result);
      mappingChar(response.result);
      setLoading(false);
    });
  };

  useEffect(() => {
    const options = optionList;
    dispatcher(options);
  }, [optionList]);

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
      <div>
        <PageHeader
          title={translate('process_server')}
          ghost={false}
          extra={[
            <Button
              key={`${uniqueId()}`}
              icon={<FileExcelOutlined />}
              onClick={() => {
                handelExportExcel();
              }}
              type="primary"
            >
              {translate('export_excel')}
            </Button>,
            <Button key={`${uniqueId()}`} icon={<ReloadOutlined />} onClick={handelDataTableLoad}>
              {translate('refresh')}
            </Button>,
          ]}
          style={{
            padding: '20px 0px',
          }}
        ></PageHeader>
      </div>
      <Table
        bordered={true}
        loading={loading}
        key={`${uniqueId()}`}
        columns={columns}
        dataSource={dataSource}
        pagination={{
          pageSize: parseInt(pagination.pageSize),
          total: parseInt(pagination.total),
          current: parseInt(pagination.current),
          onShowSizeChange: handShowSizeChange,
          showSizeChanger: true,
        }}
        onChange={handelDataTableLoad}
      />
    </Card>
  );
}
