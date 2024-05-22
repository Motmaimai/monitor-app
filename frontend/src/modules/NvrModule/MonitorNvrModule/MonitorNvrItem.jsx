import React, { useEffect, useRef, useState } from 'react';
import { Badge, Card, Col, Image, List, Row, Switch, Typography } from 'antd';
import useLanguage from '@/locale/useLanguage';
import { generate as uniqueId } from 'shortid';
import './style.css';
import CardPing from '@/components/CardPing';
import { useDispatch } from 'react-redux';
import { monitor } from '@/redux/monitor/actions';
import image from '../../../style/images/device/nvr.png';
import NvrInfo from '@/components/NvrInfo';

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
          <Image width="100%" src={image} />
          <div className="nvr-info">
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
                    monitor.update({
                      entity,
                      id: selectedItem?._id,
                      jsonData: { isReport: checked },
                    })
                  );
                }}
              />
            </p>
          </div>
        </Col>
        <Col className="gutter-row" span={12}>
          <CardPing ip4={selectedItem.ip4} />
        </Col>
        <Col className="gutter-row" span={24}>
          <NvrInfo ip4={selectedItem.ip4} />
        </Col>
      </Row>
    </Card>
  );
}
