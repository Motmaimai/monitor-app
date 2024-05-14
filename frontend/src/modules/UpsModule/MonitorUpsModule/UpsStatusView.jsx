import { Card, Col, Row, Tag } from 'antd';
import React, { useEffect, useRef, useState } from 'react';
import useLanguage from '@/locale/useLanguage';
import './style.css';
import { request } from '@/request';
import { stringConnect, stringToGauge, switchReason, timeToMinutes } from '@/utils/helpers';

// String View Data
function StringView({ data, type }) {
  const [value, setValue] = useState(null);

  useEffect(() => {
    switchValue(data, type);
  }, [data, type]);

  const switchValue = (data, type) => {
    let result = null;
    if (data == undefined) {
      return null;
    }
    switch (type) {
      case 'string':
        result = data;
        break;
      case 'gauge':
        result = stringToGauge(data, '%');
        break;
      case 'gauge-c':
        result = stringToGauge(data, '°C');
        break;
      case 'gauge-v':
        result = stringToGauge(data, 'VAC');
        break;
      case 'gauge-h':
        result = stringToGauge(data, 'Hz');
        break;
      case 'gauge-w':
        result = stringToGauge(data, '%Watts');
        break;
      case 'gauge-a':
        result = stringToGauge(data, 'Amps');
        break;
      case 'gauge-b':
        result = stringToGauge(data, 'VDC');
        break;
      case 'gauge-va':
        result = stringToGauge(data, '%VA');
        break;
      case 'connect-a':
        result = stringConnect(data, '%');
        break;
      case 'connect-b':
        result = stringConnect(data, 'VAC');
        break;
      case 'connect-c':
        result = stringConnect(data, 'Hz');
        break;
      case 'connect-d':
        result = stringConnect(data, 'Amps');
        break;
      case 'time':
        result = timeToMinutes(data);
        break;
      case 'tag-reason-true-false':
        result = data == 1 ? 'OK' : 'Need replacement';
        break;
      case 'tag-comms-true-false':
        result = data == 1 ? 'Yes' : 'No';
        break;
      case 'tag-test-true-false':
        result = data == 1 ? 'Pass' : 'Fail';
        break;
      case 'switch-reason':
        result = switchReason(data);
        break;
      default:
        break;
    }
    setValue(result);
  };

  return <>{value}</>;
}

export default function UpsStatusView({ entity = 'ups', selectedItem }) {
  const translate = useLanguage();
  const [ups, setUps] = useState();

  const upsGetInfo = () => {
    let url = `/ups/getInfo/${selectedItem._id}`;
    request.get({ entity: url }).then((res) => {
      if (res.success) {
        setUps(res.result);
      }
    });
  };

  useEffect(() => {
    upsGetInfo();
  }, [selectedItem]);
  return (
    <>
      <Card title={translate('general_ups_monitoring_info')}>
        <Row gutter={[12, 0]}>
          <Col className="gutter-row" span={8}>
            <b>{translate('ups_type')}</b>
            <p>
              <StringView data={ups?.type} type="string" />
            </p>
          </Col>
        </Row>
      </Card>
      <Card title={translate('battery_information')}>
        <Row gutter={[12, 0]}>
          <Col className="gutter-row" span={8}>
            <b>{translate('battery_capacity')}</b>
            <p>
              <StringView data={ups?.battery?.capacity} type="gauge" />
            </p>
          </Col>
          <Col className="gutter-row" span={8}>
            <b>{translate('battery_temperature')}</b>
            <p>
              <StringView data={ups?.battery?.temperature} type="gauge-c" />
            </p>
          </Col>
          <Col className="gutter-row" span={8}>
            <b>{translate('runtime_remaining')}</b>
            <p>
              <StringView data={ups?.battery?.runtime} type="time" />
            </p>
          </Col>
          <Col className="gutter-row" span={8}>
            <b>{translate('battery_replace')}</b>
            <p>
              <Tag color="orange">
                <StringView data={ups?.battery?.replace} type="tag-reason-true-false" />
              </Tag>
            </p>
          </Col>
        </Row>
      </Card>

      <Card title={translate('ups_input')}>
        <Row gutter={[12, 0]}>
          <Col className="gutter-row" span={8}>
            <b>{translate('input_voltage')}</b>
            <p>
              <StringView data={ups?.input?.voltage} type="connect-b" />
            </p>
          </Col>

          <Col className="gutter-row" span={8}>
            <b>{translate('input_frequency')}</b>
            <p>
              <StringView data={ups?.input?.frequency} type="connect-c" />
            </p>
          </Col>
          <Col className="gutter-row" span={8}>
            <b>{translate('reason_for_last_transfer')}</b>
            <p>
              <StringView data={ups?.input?.reason} type="switch-reason" />
            </p>
          </Col>
        </Row>
      </Card>
      <Card title={translate('ups_output')}>
        <Row gutter={[12, 0]}>
          <Col className="gutter-row" span={8}>
            <b>{translate('output_voltage')}</b>
            <p>
              <StringView data={ups?.output?.voltage} type="connect-b" />
            </p>
          </Col>
          <Col className="gutter-row" span={8}>
            <b>{translate('output_frequency')}</b>
            <p>
              <StringView data={ups?.output?.frequency} type="connect-c" />
            </p>
          </Col>
          <Col className="gutter-row" span={8}>
            <b>{translate('output_load')}</b>
            <p>
              <StringView data={ups?.output?.load} type="connect-a" />
            </p>
          </Col>
          <Col className="gutter-row" span={8}>
            <b>{translate('output_current')}</b>
            <p>
              <StringView data={ups?.output?.current} type="connect-d" />
            </p>
          </Col>
        </Row>
      </Card>
      {/* <Card title={translate('diagnostics')}>
        <Row gutter={[12, 0]}>
          <Col className="gutter-row" span={8}>
            <b>{translate('comms')}</b>
            <p>
              <StringView data={ups?.diagnostics?.comms} type="tag-comms-true-false" />
            </p>
          </Col>
          <Col className="gutter-row" span={8}>
            <b>{translate('last_self_test_result')}</b>
            <p>
              <StringView data={ups?.diagnostics?.test_result} type="tag-test-true-false" />
            </p>
          </Col>
          <Col className="gutter-row" span={8}>
            <b>{translate('last_self_test_date')}</b>
            <p>
              <StringView data={ups?.diagnostics?.test_date} type="string" />
            </p>
          </Col>
        </Row>
      </Card> */}
    </>
  );
}
