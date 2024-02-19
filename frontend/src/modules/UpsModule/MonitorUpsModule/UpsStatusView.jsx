import { Card, Col, Row } from 'antd';
import React, { useEffect, useRef, useState } from 'react';
import useLanguage from '@/locale/useLanguage';
import './style.css';
import { request } from '@/request';
import { stringToGauge } from '@/utils/helpers';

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
      <Card title="Information">
        <Row gutter={[12, 0]}>
          <Col className="gutter-row" span={8}>
            <b>Last Battery Transfer</b>
            <p>
              <StringView
                entity={entity}
                selectedItem={selectedItem}
                type="string"
                oid="1.3.6.1.4.1.318.1.1.1.2.3.2.0"
              />
            </p>
          </Col>
          <Col className="gutter-row" span={8}>
            <b>Internal Temperature</b>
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
            <b>Runtime Remaining</b>
            <p></p>
          </Col>
        </Row>
      </Card>
      <Card title="Power">
        <Row gutter={[12, 0]}>
          <Col className="gutter-row" span={8}>
            <b>Input Voltage </b>
            <p>
              <StringView
                entity={entity}
                selectedItem={selectedItem}
                type="gauge-v"
                oid="1.3.6.1.4.1.318.1.1.1.3.3.1.0"
              />
            </p>
          </Col>
          <Col className="gutter-row" span={8}>
            <b>Output Voltage </b>
            <p>
              <StringView
                entity={entity}
                selectedItem={selectedItem}
                type="gauge-v"
                oid="1.3.6.1.4.1.318.1.1.1.3.3.3.0"
              />
            </p>
          </Col>
          <Col className="gutter-row" span={8}>
            <b>Frequency</b>
            <p>
              <StringView
                entity={entity}
                selectedItem={selectedItem}
                type="gauge-h"
                oid="1.3.6.1.4.1.318.1.1.1.3.3.4.0"
              />
            </p>
          </Col>
        </Row>
      </Card>
      <Card title="Load">
        <Row gutter={[12, 0]}>
          <Col className="gutter-row" span={8}>
            <b>Load Power</b>
            <p>
              <StringView
                entity={entity}
                selectedItem={selectedItem}
                type="gauge-w"
                oid="1.3.6.1.4.1.318.1.1.1.4.3.3.0"
              />
            </p>
          </Col>
          <Col className="gutter-row" span={8}>
            <b>Load Current</b>
            <p>
              <StringView
                entity={entity}
                selectedItem={selectedItem}
                type="gauge-a"
                oid="1.3.6.1.4.1.318.1.1.1.4.3.4.0"
              />
            </p>
          </Col>
          <Col className="gutter-row" span={8}>
            <b>Apparent Load Power</b>
            <p></p>
          </Col>
        </Row>
      </Card>
      <Card title="Battery">
        <Row gutter={[12, 0]}>
          <Col className="gutter-row" span={8}>
            <b>Capacity</b>
            <p>
              <StringView
                entity={entity}
                selectedItem={selectedItem}
                type="string"
                oid="1.3.6.1.4.1.318.1.1.1.2.3.1.0"
              />
            </p>
          </Col>
          <Col className="gutter-row" span={8}>
            <b>Battery Voltage</b>
            <p></p>
          </Col>
        </Row>
      </Card>
    </>
  );
}
