import { Card, Col, Row, Tag } from 'antd';
import React, { useEffect, useRef, useState } from 'react';
import useLanguage from '@/locale/useLanguage';
import './style.css';
import { request } from '@/request';
import { stringConnect, stringToGauge, switchReason, timeToMinutes } from '@/utils/helpers';

// String View Data
function StringView({ entity, selectedItem, type, oid }) {
  const [value, setValue] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    request.get({ entity: `${entity}/snmp/${selectedItem?._id}/${oid}` }).then((response) => {
      switchValue(type, response.result);
      setLoading(false);
    });
  }, []);

  const switchValue = (type, data) => {
    let result = null;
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
  const [datasource, setDataSource] = useState([]);

  return (
    <>
      <Card title={translate('general_ups_monitoring_info')}>
        <Row gutter={[12, 0]}>
          <Col className="gutter-row" span={8}>
            <b>{translate('ups_type')}</b>
            <p>
              <StringView
                entity={entity}
                selectedItem={selectedItem}
                type="string"
                oid="1.3.6.1.4.1.318.1.1.1.1.1.1.0"
              />
            </p>
          </Col>
        </Row>
      </Card>
      <Card title={translate('battery_information')}>
        <Row gutter={[12, 0]}>
          <Col className="gutter-row" span={8}>
            <b>{translate('battery_capacity')}</b>
            <p>
              <StringView
                entity={entity}
                selectedItem={selectedItem}
                type="gauge"
                oid="1.3.6.1.4.1.318.1.1.1.2.3.1.0"
              />
            </p>
          </Col>
          <Col className="gutter-row" span={8}>
            <b>{translate('battery_temperature')}</b>
            <p>
              <StringView
                entity={entity}
                selectedItem={selectedItem}
                type="gauge-c"
                oid="1.3.6.1.4.1.318.1.1.1.2.3.2.0"
              />
            </p>
          </Col>
          <Col className="gutter-row" span={8}>
            <b>{translate('runtime_remaining')}</b>
            <p>
              <StringView
                entity={entity}
                selectedItem={selectedItem}
                type="time"
                oid="1.3.6.1.4.1.318.1.1.1.2.2.3.0"
              />
            </p>
          </Col>
          <Col className="gutter-row" span={8}>
            <b>{translate('battery_replace')}</b>
            <p>
              <Tag color="orange">
                <StringView
                  entity={entity}
                  selectedItem={selectedItem}
                  type="tag-reason-true-false"
                  oid="1.3.6.1.4.1.318.1.1.1.2.2.4.0"
                />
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
              <StringView
                entity={entity}
                selectedItem={selectedItem}
                type="connect-b"
                oid="1.3.6.1.4.1.318.1.1.1.3.2.1.0"
              />
            </p>
          </Col>

          <Col className="gutter-row" span={8}>
            <b>{translate('input_frequency')}</b>
            <p>
              <StringView
                entity={entity}
                selectedItem={selectedItem}
                type="connect-c"
                oid="1.3.6.1.4.1.318.1.1.1.3.2.4.0"
              />
            </p>
          </Col>
          <Col className="gutter-row" span={8}>
            <b>{translate('reason_for_last_transfer')}</b>
            <p>
              <StringView
                entity={entity}
                selectedItem={selectedItem}
                type="switch-reason"
                oid="1.3.6.1.4.1.318.1.1.1.3.2.5.0"
              />
            </p>
          </Col>
        </Row>
      </Card>
      <Card title={translate('ups_output')}>
        <Row gutter={[12, 0]}>
          <Col className="gutter-row" span={8}>
            <b>{translate('output_voltage')}</b>
            <p>
              <StringView
                entity={entity}
                selectedItem={selectedItem}
                type="connect-b"
                oid="1.3.6.1.4.1.318.1.1.1.4.2.1.0"
              />
            </p>
          </Col>
          <Col className="gutter-row" span={8}>
            <b>{translate('output_frequency')}</b>
            <p>
              <StringView
                entity={entity}
                selectedItem={selectedItem}
                type="connect-c"
                oid="1.3.6.1.4.1.318.1.1.1.4.2.2.0"
              />
            </p>
          </Col>
          <Col className="gutter-row" span={8}>
            <b>{translate('output_load')}</b>
            <p>
              <StringView
                entity={entity}
                selectedItem={selectedItem}
                type="connect-a"
                oid="1.3.6.1.4.1.318.1.1.1.4.2.3.0"
              />
            </p>
          </Col>
          <Col className="gutter-row" span={8}>
            <b>{translate('output_current')}</b>
            <p>
              <StringView
                entity={entity}
                selectedItem={selectedItem}
                type="connect-d"
                oid="1.3.6.1.4.1.318.1.1.1.4.2.4.0"
              />
            </p>
          </Col>
        </Row>
      </Card>
      <Card title={translate('diagnostics')}>
        <Row gutter={[12, 0]}>
          <Col className="gutter-row" span={8}>
            <b>{translate('comms')}</b>
            <p>
              <StringView
                entity={entity}
                selectedItem={selectedItem}
                type="tag-comms-true-false"
                oid="1.3.6.1.4.1.318.1.1.1.8.1.0"
              />
            </p>
          </Col>
          <Col className="gutter-row" span={8}>
            <b>{translate('last_self_test_result')}</b>
            <p>
              <StringView
                entity={entity}
                selectedItem={selectedItem}
                type="tag-test-true-false"
                oid="1.3.6.1.4.1.318.1.1.1.7.2.3.0"
              />
            </p>
          </Col>
          <Col className="gutter-row" span={8}>
            <b>{translate('last_self_test_date')}</b>
            <p>
              <StringView
                entity={entity}
                selectedItem={selectedItem}
                type="string"
                oid="1.3.6.1.4.1.318.1.1.1.7.2.4.0"
              />
            </p>
          </Col>
        </Row>
      </Card>
    </>
  );
}
