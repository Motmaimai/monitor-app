import React, { useEffect, useRef, useState } from 'react';
import { Button, Card, Col, Input, Row, Space, Table, Form, Tag } from 'antd';
import useLanguage from '@/locale/useLanguage';
import { formatSizeUnits, timeTicksToHours } from '@/utils/helpers';
import { generate as uniqueId } from 'shortid';
import './style.css';
import { request } from '@/request';
import IPAddressTable from './IPAddressTable';
import InterfaceTable from './InterfaceTable';
import UpsStatusView from './UpsStatusView';
import HistoryTable from './HistoryTable';
import EventLog from './EventLog';

function SNMPView({ entity, selectedItem, data }) {
  useEffect(() => {
    console.log(selectedItem);
  }, []);

  const switchUrl = (mibItem) => {
    switch (mibItem.type) {
      case 'table':
        return `${entity}/snmp/table-view/${selectedItem?._id}/${data.oid}`;
      default:
        return `${entity}/snmp/${selectedItem?._id}/${data.oid}`;
    }
  };

  const switchView = () => {
    switch (data.type) {
      case 'string':
      case 'timetick':
      case 'memory':
        return <StringView key={`${uniqueId()}`} mib={data} url={switchUrl(data)} />;
      case 'table':
        return <TableView key={`${uniqueId()}`} mib={data} url={switchUrl(data)} />;
      default:
        return <h3>View Not Support</h3>;
    }
  };

  return <>{switchView()}</>;
}
// String View Data
function StringView({ mib, url }) {
  const [value, setValue] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    request.get({ entity: url }).then((response) => {
      switchValue(mib.type, response.result);
      setLoading(false);
    });
  }, [url]);

  const switchValue = (type, data) => {
    let result = null;
    switch (type) {
      case 'string':
        result = data;
        break;
      case 'timetick':
        result = `${timeTicksToHours(data)} (${data})`;
        break;
      case 'memory':
        result = `${formatSizeUnits(data)}`;
        break;
      default:
        break;
    }
    setValue(result);
  };

  return (
    <Card key={`${uniqueId()}`} loading={loading} title={mib?.description} bordered={false}>
      <div key={`${uniqueId()}`}>
        <p>OID : {mib?.oid}</p>
        <p>Value : {value}</p>
      </div>
    </Card>
  );
}
// Table View Data
function TableView({ mib, url }) {
  const [loading, setLoading] = useState(true);

  const [dataSource, setDataSource] = useState([]);
  const [columns, setColumns] = useState([]);

  useEffect(() => {
    request.get({ entity: url }).then((response) => {
      setDataSource(response.result);
      setLoading(false);
    });
  }, [url]);

  useEffect(() => {
    if (mib.config !== undefined) {
      setColumns(mib.config);
    }
  }, [mib]);

  return (
    <Card key={`${uniqueId()}`} title={mib?.description} bordered={false}>
      <Table
        loading={loading}
        key={`${uniqueId()}`}
        scroll={{ x: 1300 }}
        dataSource={dataSource}
        columns={columns}
      />
    </Card>
  );
}

export default function MonitorUpsItem({ config, selectedItem }) {
  const translate = useLanguage();
  const { entity, ENTITY_NAME } = config;

  useEffect(() => {
    if (selectedItem) {
      console.log(selectedItem);
    }
  }, [selectedItem]);

  return (
    <Card
      title={`${translate('ups_monitor_analytic')} : ${selectedItem.ip4}`}
      bordered={false}
      style={{ width: '100%', margin: '10px 0px 10px 0px' }}
    >
      <Row gutter={[12, 0]}>
        <Col className="gutter-row" span={24}>
          <UpsStatusView entity={entity} selectedItem={selectedItem} />
        </Col>
        {selectedItem.mib_tree
          .sort((a, b) => a.order - b.order)
          .map((item, index) => {
            return (
              <Col key={`${uniqueId()}`} className="gutter-row" span={item?.width}>
                <SNMPView
                  key={`${uniqueId()}`}
                  entity={entity}
                  selectedItem={selectedItem}
                  data={item}
                />
              </Col>
            );
          })}
        <Col className="gutter-row" span={24}>
          {/* <HistoryTable selectedItem={selectedItem} /> */}
          <EventLog selectedItem={selectedItem} />
        </Col>
        {/* <Col className="gutter-row" span={24}>
          <InterfaceTable entity={entity} selectedItem={selectedItem} oid="1.3.6.1.2.1.2.2" />
        </Col>
        <Col className="gutter-row" span={24}>
          <IPAddressTable entity={entity} selectedItem={selectedItem} oid="1.3.6.1.2.1.4.22" />
        </Col> */}
      </Row>
    </Card>
  );
}
