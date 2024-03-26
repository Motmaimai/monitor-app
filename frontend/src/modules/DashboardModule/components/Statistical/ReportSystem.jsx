import React, { useEffect, useState } from 'react';
import { Card, Col, Row } from 'antd';
import useLanguage from '@/locale/useLanguage';
import CountItem from '../CountItem';
import ServerCheckSheet from '../ServerCheckSheet';

export default function ReportSystem() {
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
