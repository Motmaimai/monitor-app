import { Button, Card, Col, Row, Table } from 'antd';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import useLanguage from '@/locale/useLanguage';
import { generate as uniqueId } from 'shortid';
import './style.css';
import { request } from '@/request';
import {
  formatDatetime,
  stringConnect,
  stringToGauge,
  stringToNumber,
  switchReason,
  timeToMinutes,
} from '@/utils/helpers';
import { PageHeader } from '@ant-design/pro-layout';
import { FileExcelOutlined, ReloadOutlined } from '@ant-design/icons';
import { Excel } from 'antd-table-saveas-excel';
import ChartLine from '@/modules/ChartModule/Line';

export default function HistoryTable({ selectedItem }) {
  const translate = useLanguage();
  const [dataSource, setDataSource] = useState([]);
  const [pagination, setPagination] = useState([]);
  const [optionList, setOptionList] = useState();
  const [chartData, setChartData] = useState([]);
  const [loading, setLoading] = useState(true);

  const columns = [
    {
      title: translate('ip4'),
      dataIndex: 'ip4',
      key: 'ip4',
    },
    {
      title: translate('battery'),
      children: [
        {
          title: translate('capacity'),
          dataIndex: ['battery', 'capacity'],
          key: ['battery', 'capacity'],
          render: (text) => {
            return `${stringToGauge(text, '%')}`;
          },
        },
        {
          title: translate('temperature'),
          dataIndex: ['battery', 'temperature'],
          key: ['battery', 'temperature'],
          render: (text) => {
            return `${stringToGauge(text, '°C')}`;
          },
        },
        {
          title: translate('runtime'),
          dataIndex: ['battery', 'runtime'],
          key: ['battery', 'runtime'],
          render: (text) => {
            return `${timeToMinutes(text)}`;
          },
        },
        {
          title: translate('replace'),
          dataIndex: ['battery', 'replace'],
          key: ['battery', 'replace'],
          render: (text) => {
            return text == 1 ? 'OK' : 'Need replacement';
          },
        },
      ],
    },
    {
      title: translate('input'),
      children: [
        {
          title: translate('voltage'),
          dataIndex: ['input', 'voltage'],
          key: ['input', 'voltage'],
          render: (text) => {
            return stringConnect(text, 'VAC');
          },
        },
        {
          title: translate('frequency'),
          dataIndex: ['input', 'frequency'],
          key: ['input', 'frequency'],
          render: (text) => {
            return stringConnect(text, 'Hz');
          },
        },
        {
          title: translate('reason'),
          dataIndex: ['input', 'reason'],
          key: ['input', 'reason'],
          render: (text) => {
            return switchReason(text.toString());
          },
        },
      ],
    },
    {
      title: translate('output'),
      children: [
        {
          title: translate('voltage'),
          dataIndex: ['output', 'voltage'],
          key: ['output', 'voltage'],
          render: (text) => {
            return stringConnect(text, 'VAC');
          },
        },
        {
          title: translate('frequency'),
          dataIndex: ['output', 'frequency'],
          key: ['output', 'frequency'],
          render: (text) => {
            return stringConnect(text, 'Hz');
          },
        },
        {
          title: translate('load'),
          dataIndex: ['output', 'load'],
          key: ['output', 'load'],
          render: (text) => {
            return stringConnect(text, '%');
          },
        },
        {
          title: translate('current'),
          dataIndex: ['output', 'current'],
          key: ['output', 'current'],
          render: (text) => {
            return stringConnect(text, 'Amps');
          },
        },
      ],
    },
    {
      title: translate('diagnostics'),
      children: [
        {
          title: translate('comms'),
          dataIndex: ['diagnostics', 'comms'],
          key: ['diagnostics', 'comms'],
          render: (text) => {
            return text == 1 ? 'Yes' : 'No';
          },
        },
        {
          title: translate('test_result'),
          dataIndex: ['diagnostics', 'test_result'],
          key: ['diagnostics', 'test_result'],
          render: (text) => {
            return text == 1 ? 'Pass' : 'Fail';
          },
        },
        {
          title: translate('test_date'),
          dataIndex: ['diagnostics', 'test_date'],
          key: ['diagnostics', 'test_date'],
          render: (text) => {
            return text;
          },
        },
      ],
    },

    {
      title: translate('created'),
      dataIndex: 'created',
      key: 'created',
      render: (text) => {
        return new Date(text).toString();
      },
    },
  ];

  const handelExportExcel = () => {
    const excel = new Excel();
    excel
      .addSheet('ups-history')
      .addColumns(columns)
      .addDataSource(dataSource, {
        str2Percent: true,
      })
      .saveAs('UpsHistory.xlsx');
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
    let entity = 'ups-history';
    let url = `${entity}/findUps/${selectedItem?._id}`;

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

  const mappingChar = (data) => {
    let array = [];
    data.forEach((element) => {
      array.push({
        date: formatDatetime(element.created),
        value: stringToNumber(element.battery?.temperature),
      });
    });
    setChartData(array);
  };

  useEffect(() => {
    const options = optionList;
    dispatcher(options);
  }, [optionList]);

  return (
    <>
      <div>
        <ChartLine
          name={translate('chart_ups_history_battery_temperature')}
          data={chartData}
          xField="date"
          yField="value"
        />
      </div>
      <div>
        <PageHeader
          title={translate('ups_history')}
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
        key={uniqueId()}
        bordered={true}
        loading={loading}
        scroll={{ x: 1300 }}
        dataSource={dataSource}
        columns={columns}
        pagination={{
          pageSize: parseInt(pagination.pageSize),
          total: parseInt(pagination.total),
          current: parseInt(pagination.current),
          onShowSizeChange: handShowSizeChange,
          showSizeChanger: true,
        }}
        onChange={handelDataTableLoad}
      />
    </>
  );
}
