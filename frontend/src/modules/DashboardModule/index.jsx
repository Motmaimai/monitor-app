import React, { useEffect, useState } from 'react';
import { Col, Row  } from 'antd';
import AnalyticServerMonitorCard from './components/ServerMonitorCard';
import ChartLine from '../ChartModule/Line';
import ChartProcess from '../ChartModule/Process';

export default function DashboardModule() {
  return (
    <>
      <Row>
        <Col span={24}>
          <AnalyticServerMonitorCard name="Mes App : 100.100.154.2" />
        </Col>
      </Row>
      <Row>
        <Col span={12}>
          <ChartLine />
        </Col>
        <Col span={12}>
          <ChartProcess data={[]} name="Process" />
        </Col>
      </Row>
    </>
  );
}
