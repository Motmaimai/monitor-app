import React, { useEffect, useRef, useState } from 'react';
import { Card, Col, Row, Table, Tabs } from 'antd';
import { DeviceLocation, EmptyState } from '@/components/infra';
import useLanguage from '@/locale/useLanguage';
import { formatSizeUnits, timeTicksToHours } from '@/utils/helpers';
import './style.css';
import { request } from '@/request';
import SwitchRouterView from './SwitchRouterView';
import IPAddressTable from './IPAddressTable';
import InterfaceTable from './InterfaceTable';

function SNMPView({ entity, selectedItem, data }) {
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
        return <StringView mib={data} url={switchUrl(data)} />;
      case 'table':
        return <TableView mib={data} url={switchUrl(data)} />;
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
    <Card loading={loading} title={mib?.description} bordered={false}>
      <div>
        <p>OID : {mib?.oid}</p>
        <p>Value : {value}</p>
      </div>
    </Card>
  );
}
// Table View Data
function TableView({ mib, url }) {
  const [loading, setLoading] = useState(true);

  const [dataSource, setDataSource] = useState(null);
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
    <Card title={mib?.description} bordered={false}>
      <Table
        loading={loading}
       
        scroll={{ x: 1300 }}
        dataSource={dataSource}
        columns={columns}
      />
    </Card>
  );
}

// Trang chi tiết Switch chia tab: cổng (ifTable qua SNMP), thông số MIB, bảng IP/ARP, vị trí.
export default function MonitorSwitchItem({ config, selectedItem }) {
  const translate = useLanguage();
  const { entity } = config;
  const mibs = [...(selectedItem.mib_tree || [])].sort((a, b) => a.order - b.order);

  const items = [
    {
      key: 'ports',
      label: translate('tab_ports'),
      children: (
        <div className="infra-stack">
          <SwitchRouterView entity={entity} selectedItem={selectedItem} oid="1.3.6.1.2.1.2.2" />
          <InterfaceTable entity={entity} selectedItem={selectedItem} oid="1.3.6.1.2.1.2.2" />
        </div>
      ),
    },
    {
      key: 'snmp',
      label: translate('tab_snmp'),
      children: mibs.length ? (
        <Row gutter={[12, 12]}>
          {mibs.map((item) => (
            <Col key={`${item.oid}-${item.order}`} xs={24} lg={item?.width || 12}>
              <SNMPView entity={entity} selectedItem={selectedItem} data={item} />
            </Col>
          ))}
        </Row>
      ) : (
        <EmptyState description={translate('no_mib_config')} />
      ),
    },
    {
      key: 'arp',
      label: translate('tab_ip_table'),
      children: <IPAddressTable entity={entity} selectedItem={selectedItem} oid="1.3.6.1.2.1.4.22" />,
    },
    { key: 'location', label: translate('location'), children: <DeviceLocation device={selectedItem} /> },
  ];

  return <Tabs className="infra-detail-tabs" items={items} />;
}
