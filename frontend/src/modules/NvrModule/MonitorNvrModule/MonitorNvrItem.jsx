import React, { useEffect, useRef, useState } from 'react';
import { Card, Col, Row, Switch } from 'antd';
import useLanguage from '@/locale/useLanguage';
import { generate as uniqueId } from 'shortid';
import './style.css';
import CardPing from '@/components/CardPing';
import { useDispatch } from 'react-redux';
import { monitor } from '@/redux/monitor/actions';

export default function MonitorNvrItem({ config, selectedItem }) {
  const translate = useLanguage();
  const dispatch = useDispatch();
  const { entity, ENTITY_NAME } = config;

  useEffect(() => {
    if (selectedItem) {
      console.log('selectedItem : ', selectedItem);
    }
  }, [selectedItem]);

  return (
    <Card
      title={`${translate('nvr_monitor_analytic')} : ${selectedItem.ip4}`}
      bordered={false}
      style={{ width: '100%', margin: '10px 0px 10px 0px' }}
    >
      <Row gutter={[12, 0]}>
        <Col className="gutter-row" span={12}>
          <p>
            {translate('nvr_title')} : {selectedItem?.title}
          </p>
          <p>
            {translate('nvr_ip4')} : {selectedItem?.ip4}
          </p>
          <p>
            {translate('part')} : {selectedItem?.part?.name}
          </p>
          <p>
            {translate('is_report')} :{' '}
            <Switch
              checkedChildren={translate('is_report')}
              unCheckedChildren={translate('not_report')}
              defaultChecked={selectedItem?.isReport}
              onChange={(checked) => {
                dispatch(
                  monitor.update({ entity, id: selectedItem?._id, jsonData: { isReport: checked } })
                );
              }}
            />
          </p>
        </Col>
        <Col className="gutter-row" span={12}>
          <CardPing ip4={selectedItem.ip4} />
        </Col>
      </Row>
    </Card>
  );
}
