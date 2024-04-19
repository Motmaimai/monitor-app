import { Card, Col, Row } from 'antd';
import React, { useEffect, useRef, useState } from 'react';
import useLanguage from '@/locale/useLanguage';
import './style.css';
import { request } from '@/request';
import { generate as uniqueId } from 'shortid';

export default function SwitchRouterView({
  entity = 'switch',
  selectedItem,
  oid = '1.3.6.1.2.1.2.2',
}) {
  const translate = useLanguage();
  const [dataSource, setDataSource] = useState([]);

  useEffect(() => {
    console.log('dataSource : ', dataSource);
  }, [dataSource]);

  useEffect(() => {
    let url = `${entity}/snmp/table-view/${selectedItem?._id}/${oid}`;
    request.get({ entity: url }).then((response) => {
      let router = [];
      response.result.forEach((element) => {
        if (element[3] == 6) {
          router.push(element);
        }
      });
      setDataSource(router);
    });
    console.log('selectedItem : ', selectedItem);
  }, [selectedItem]);

  return (
    <Card
      title={`Switch Router View`}
      bordered={false}
      style={{ width: '100%', margin: '10px 0px 10px 0px' }}
      key={`${uniqueId()}`}
    >
      <div className="switch-router-view">
        <div className="switch-router-name">
          <h3>Switch name : {selectedItem.title}</h3>
        </div>
        <div className="container-row">
          <div className="container-port">
            {dataSource
              .sort((a, b) => a[1] - b[1])
              .map((item, index) => {
                return (
                  <div key={uniqueId()} className={'port-item ' + (item[8] == '1' ? 'active' : '')}>
                    {index + 1}
                  </div>
                );
              })}
          </div>
        </div>
      </div>
    </Card>
  );
}
