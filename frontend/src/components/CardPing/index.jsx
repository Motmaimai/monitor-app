import { request } from '@/request';
import { Card, Col, Row, Tag, Tooltip } from 'antd';
import React, { useState, useEffect } from 'react';
import useLanguage from '@/locale/useLanguage';

import { useDispatch, useSelector } from 'react-redux';
import { monitor } from '@/redux/monitor/actions';
import { selectCommonPingItem } from '@/redux/monitor/selectors';

import './style.css';

const CardPing = ({ ip4 }) => {
  const translate = useLanguage();
  const dispatch = useDispatch();
  const [data, setData] = useState();

  const { result: pingResult, isLoading, isSuccess } = useSelector(selectCommonPingItem);
  const ping = () => {
    // let url = `common/pingIp/${ip4}`;
    // request.get({ entity: url }).then((response) => {
    //   setData(response.result);
    // });

    dispatch(monitor.commonPing({ ip4: ip4 }));
  };

  useEffect(() => {
    if (isSuccess) {
      setData(pingResult);
    }
  }, [pingResult]);

  useEffect(() => {
    ping();
  }, [ip4]);

  return (
    <Card
      title={translate('ping_information')}
      bordered={false}
      loading={isLoading}
      style={{ height: '100%' }}
    >
      <Row span={12}>
        <Col span={24}>
          <Row span={12}>
            <Col span={12}>
              <p>
                {translate('ip_host')} : {data?.inputHost}
              </p>
              <p>
                {translate('host')} : {data?.host}
              </p>
              <p>
                {translate('alive')} :
                {data?.alive ? (
                  <Tag color="green">Connected</Tag>
                ) : (
                  <Tag color="red">Disconnect</Tag>
                )}
              </p>
              <p>
                {translate('numeric_host')} : {data?.numeric_host}
              </p>
            </Col>
            <Col span={12} className="time-group">
              <Tooltip
                className="w-50"
                placement="topLeft"
                title="Time (float) in ms for first successful ping response"
              >
                {translate('time')} : {data?.time}
              </Tooltip>
              <div className="w-50">
                {data?.times.map(function (data, i) {
                  return `${data} ms`;
                })}
              </div>
              <Tooltip
                className="w-50"
                placement="topLeft"
                title="Minimum time for collection records"
              >
                {translate('min')} : {data?.min}
              </Tooltip>
              <Tooltip
                className="w-50"
                placement="topLeft"
                title="Maximum time for collection records"
              >
                {translate('max')} : {data?.max}
              </Tooltip>
              <Tooltip
                className="w-50"
                placement="topLeft"
                title="Average time for collection records"
              >
                {translate('avg')} : {data?.avg}
              </Tooltip>
              <Tooltip
                className="w-50"
                placement="topLeft"
                title="Standard deviation time for collected records"
              >
                {translate('stddev')} : {data?.stddev}
              </Tooltip>
              <Tooltip
                className="w-50"
                placement="topLeft"
                title="Packet Losses in percent (100% -> '100.000')"
              >
                {translate('packet_loss')} : {data?.packetLoss}
              </Tooltip>
            </Col>
          </Row>
        </Col>
        <Col span={24}>
          <div className="cmd">{data?.output}</div>
        </Col>
      </Row>
    </Card>
  );
};

export default CardPing;
