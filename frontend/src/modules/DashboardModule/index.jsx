import React, { useEffect, useState } from 'react';
import { Card, Col, Progress, Row, Table } from 'antd';
import ServerCheckSheet from './components/ServerCheckSheet';
import CountItem from './components/CountItem';

export default function DashboardModule() {
  return (
    <>
      <Row gutter={16}>
        <Col span={6}>
          <CountItem entity="server" />
        </Col>
        <Col span={6}>
          <CountItem entity="device" />
        </Col>
        <Col span={6}>
          <CountItem entity="switch" />
        </Col>
        <Col span={6}>
          <CountItem entity="ups" />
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
