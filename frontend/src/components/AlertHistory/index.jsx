import React, { useState, useEffect } from 'react';
import { Card, Col, Progress, Row, Table, Tag } from 'antd';
import { request } from '@/request';
import useLanguage from '@/locale/useLanguage';
import { Area } from '@ant-design/plots';
import './style.css';
import { formatDatetime } from '@/utils/helpers';
import { BackwardOutlined } from '@ant-design/icons';

const AlertHistory = ({ ip4 }) => {
  const translate = useLanguage();
  const [loading, setLoading] = useState(true);
  const [uptime, setUptime] = useState(0);
  const [incidents, setIncidents] = useState(0);
  const [avg, setAvg] = useState(0);
  const [chart, setChart] = useState([]);
  const [dataSource, setDataSource] = useState([]);

  const config = {
    data: chart,
    xField: 'date',
    yField: 'time',
    style: {
      fill: 'linear-gradient(-90deg, white 0%, darkgreen 100%)',
    },
    axis: {
      y: { labelFormatter: '~s' },
    },
    line: {
      style: {
        stroke: 'darkgreen',
        strokeWidth: 2,
      },
    },
  };

  const getLog = () => {
    setLoading(true);
    let url = `alert/findIp/${ip4}`;
    request.get({ entity: url }).then((response) => {
      setIncidents(response.result.filter((x) => x.ping.time === 'unknown').length);
      setChart(
        response.result.map((v, i) => {
          return {
            date: formatDatetime(v.created),
            time: v.ping.time === 'unknown' ? null : v.ping.time,
          };
        })
      );
      setDataSource(
        response.result.map((v, i) => {
          return {
            key: i,
            status: v.status,
            date: v.created,
            time: v.ping.time,
            message: v.ping.output,
          };
        })
      );

      setLoading(false);
    });
  };

  const columns = [
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      render: (text) => {
        return <Tag color={text == 'success' ? 'green' : 'red'}>{text.toUpperCase()}</Tag>;
      },
    },
    {
      title: 'date',
      dataIndex: 'date',
      key: 'date',
      render: (text) => {
        return formatDatetime(text);
      },
    },
    {
      title: 'time',
      dataIndex: 'time',
      key: 'time',
    },
  ];

  useEffect(() => {
    getLog();
  }, [ip4]);

  return (
    <>
      <Row>
        <Col span={8}>
          <Card loading={loading} className="card-info mt-10" title={translate('uptime')}>
            <p className="text-info">
              {uptime} {translate('times')} (s)
            </p>
          </Card>
        </Col>
        <Col span={8}>
          <Card loading={loading} className="card-info m-10" title={translate('incidents')}>
            <p className="text-info">
              {incidents} {translate('numbers')}
            </p>
          </Card>
        </Col>
        <Col span={8}>
          <Card
            loading={loading}
            className="card-info mt-10"
            title={translate('average_response_time')}
          >
            <p className="text-info">
              {avg} {translate('times')} (s)
            </p>
          </Card>
        </Col>
        <Col span={24}>
          <Card loading={loading} title={translate('response_times')}>
            <Area {...config} />
          </Card>
        </Col>
        <Col span={24}>
          <Card loading={loading} title={translate('response_times')}>
            <Table
              dataSource={dataSource}
              columns={columns}
              expandable={{
                expandedRowRender: (record) => (
                  <p
                    style={{
                      margin: 0,
                      padding: 10,
                      boxSizing: 'border-box',
                      whiteSpace: 'pre-line',
                      backgroundColor: 'black',
                      color: 'white',
                    }}
                  >
                    {record.message}
                  </p>
                ),
              }}
            />
          </Card>
        </Col>
      </Row>
    </>
  );
};

export default AlertHistory;
