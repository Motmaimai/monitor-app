import React, { useEffect, useState } from 'react';
import { Card, Col, Progress, Row, Table } from 'antd';
import ServerCheckSheet from './components/ServerCheckSheet';
import CountItem from './components/CountItem';
import useLanguage from '@/locale/useLanguage';

export default function DashboardModule() {
  const translate = useLanguage();

  return (
    <>
      <Row gutter={16}>
        <Col span={6}>
          <CountItem entity="server" name={translate('server')} />
        </Col>
        <Col span={6}>
          <CountItem entity="device" name={translate('device')} />
        </Col>
        <Col span={6}>
          <CountItem entity="switch" name={translate('switch')} />
        </Col>
        <Col span={6}>
          <CountItem entity="ups" name={translate('ups')} />
        </Col>
      </Row>
      <Row gutter={16} style={{ marginTop: '20px' }}>
        <Col span={24}>
          <Card title={translate('server_check_sheet')} bordered={false}>
            <ServerCheckSheet />
          </Card>
        </Col>
      </Row>
    </>
  );
}
