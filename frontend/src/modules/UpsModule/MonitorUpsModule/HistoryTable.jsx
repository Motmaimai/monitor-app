import { Button, Card, Col, Row, Table } from 'antd';
import React, { useEffect, useRef, useState } from 'react';
import useLanguage from '@/locale/useLanguage';
import { generate as uniqueId } from 'shortid';
import './style.css';
import { request } from '@/request';
import { stringConnect, stringToGauge, switchReason, timeToMinutes } from '@/utils/helpers';
import { PageHeader } from '@ant-design/pro-layout';
import { FileExcelOutlined, ReloadOutlined } from '@ant-design/icons';
import { Excel } from 'antd-table-saveas-excel';

export default function HistoryTable({ selectedItem }) {
  const translate = useLanguage();
  const [dataSource, setDataSource] = useState([]);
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

  const handleExportExcel = () => {
    const excel = new Excel();
    excel
      .addSheet('ups-history')
      .addColumns(columns)
      .addDataSource(dataSource, {
        str2Percent: true,
      })
      .saveAs('UpsHistory.xlsx');
  };

  useEffect(() => {
    let entity = 'ups-history';
    let url = `${entity}/findUps/${selectedItem?._id}`;
    request.get({ entity: url }).then((response) => {
      setDataSource(response.result);
      setLoading(false);
    });
  }, []);

  return (
    <>
      <div>
        <PageHeader
          title={'Ups History'}
          ghost={false}
          extra={[
            <Button
              key={`${uniqueId()}`}
              icon={<FileExcelOutlined />}
              onClick={() => {
                handleExportExcel();
              }}
              type="primary"
            >
              {translate('export-excel')}
            </Button>,
            <Button key={`${uniqueId()}`} icon={<ReloadOutlined />}>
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
        scroll={{ x: 1300 }}
        dataSource={dataSource}
        columns={columns}
      />
    </>
  );
}
