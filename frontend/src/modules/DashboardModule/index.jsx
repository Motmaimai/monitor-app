import React, { useEffect, useState } from 'react';
import { Card, Col, Progress, Row, Table } from 'antd';
const { Column, ColumnGroup } = Table;

export default function DashboardModule() {
  return (
    <>
      <Row gutter={16}>
        <Col span={8}>
          <Card title="Thiết bị (10)" bordered={false}>
            <p>
              Local : IT (5) <Progress percent={30} />
            </p>
            <p>
              Local : SMT (5) <Progress percent={30} />
            </p>
            <p>
              Local : FNL (5) <Progress percent={30} />
            </p>
          </Card>
        </Col>
        <Col span={8}>
          <Card title="Switch" bordered={false}>
            <p>
              Local : IT (5) <Progress percent={30} />
            </p>
            <p>
              Local : SMT (5) <Progress percent={30} />
            </p>
            <p>
              Local : FNL (5) <Progress percent={30} />
            </p>
          </Card>
        </Col>
        <Col span={8}>
          <Card title="Ups" bordered={false}>
            <p>
              Local : IT (5) <Progress percent={30} />
            </p>
            <p>
              Local : SMT (5) <Progress percent={30} />
            </p>
            <p>
              Local : FNL (5) <Progress percent={30} />
            </p>
          </Card>
        </Col>
      </Row>
      <Row gutter={16} style={{ marginTop: '20px' }}>
        <Col span={24}>
          <Card title="Server Check Sheet" bordered={false}>
            <ServerCheckSheet />
          </Card>
        </Col>
      </Row>
    </>
  );
}

const ServerCheckSheet = () => {
  const data = [
    {
      key: '1',
      firstName: 'John',
      lastName: 'Brown',
      age: 32,
    },
    {
      key: '2',
      firstName: 'Jim',
      lastName: 'Green',
      age: 42,
    },
    {
      key: '3',
      firstName: 'Joe',
      lastName: 'Black',
      age: 32,
    },
    {
      key: '3',
      firstName: 'Joe',
      lastName: 'Black',
      age: 32,
    },
    {
      key: '3',
      firstName: 'Joe',
      lastName: 'Black',
      age: 32,
    },
    {
      key: '3',
      firstName: 'Joe',
      lastName: 'Black',
      age: 32,
    },
    {
      key: '3',
      firstName: 'Joe',
      lastName: 'Black',
      age: 32,
    },
    {
      key: '3',
      firstName: 'Joe',
      lastName: 'Black',
      age: 32,
    },
    {
      key: '3',
      firstName: 'Joe',
      lastName: 'Black',
      age: 32,
    },
    {
      key: '3',
      firstName: 'Joe',
      lastName: 'Black',
      age: 32,
    },
    {
      key: '3',
      firstName: 'Joe',
      lastName: 'Black',
      age: 32,
    },
  ];
  return (
    <Table dataSource={data} bordered={true} pagination={false}>
      <Column title="N.O" dataIndex="age" key="age" />
      <Column title="Server" dataIndex="age" key="age" />
      <ColumnGroup title="Status">
        <Column title="OK" dataIndex="firstName" key="firstName" />
        <Column title="NG" dataIndex="lastName" key="lastName" />
      </ColumnGroup>
      <Column title="CPU %" dataIndex="age" key="age" />
      <Column title="RAM %" dataIndex="age" key="age" />
      <ColumnGroup title="C">
        <Column title="Capacity (GB)" dataIndex="firstName" key="firstName" />
        <Column title="Usage (GB)" dataIndex="lastName" key="lastName" />
        <Column title="Free (GB)" dataIndex="lastName" key="lastName" />
        <Column title="Rate usage" dataIndex="lastName" key="lastName" />
      </ColumnGroup>
      <ColumnGroup title="D">
        <Column title="Capacity (GB)" dataIndex="firstName" key="firstName" />
        <Column title="Usage (GB)" dataIndex="lastName" key="lastName" />
        <Column title="Free (GB)" dataIndex="lastName" key="lastName" />
        <Column title="Rate usage" dataIndex="lastName" key="lastName" />
      </ColumnGroup>
      <Column title="Remark" dataIndex="age" key="age" />
    </Table>
  );
};
