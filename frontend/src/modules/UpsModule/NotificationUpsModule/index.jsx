/* eslint-disable no-prototype-builtins */
import { Button, Card, Col, Row, Table } from 'antd';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import useLanguage from '@/locale/useLanguage';
import { generate as uniqueId } from 'shortid';
import { monitor } from '@/redux/monitor/actions';
import { selectListItems } from '@/redux/monitor/selectors';
import { PageHeader } from '@ant-design/pro-layout';
import { useDispatch, useSelector } from 'react-redux';
import { Layout } from 'antd';
import './style.css';
import { RedoOutlined } from '@ant-design/icons';
import { formatDatetime } from '@/utils/helpers';

const { Content } = Layout;

export default function NotificationUpsModule({ config }) {
  const translate = useLanguage();
  let { entity, DATATABLE_TITLE } = config;
  const columns = [
    {
      title: translate('created'),
      dataIndex: 'created',
      key: 'created',
      render: (text) => {
        return formatDatetime(text);
      },
    },
    {
      title: translate('type'),
      dataIndex: 'type',
      key: 'type',
    },
  ];

  const { result: listResult, isLoading: listIsLoading } = useSelector(selectListItems);

  const { pagination, items: dataSource } = listResult;

  const dispatch = useDispatch();

  const handelDataTableLoad = useCallback((pagination) => {
    const options = { page: pagination.current || 1, items: pagination.pageSize || 10 };
    dispatch(monitor.list({ entity, options }));
  }, []);

  const dispatcher = () => {
    dispatch(monitor.list({ entity }));
  };

  useEffect(() => {
    const controller = new AbortController();
    dispatcher();
    return () => {
      controller.abort();
    };
  }, []);

  return (
    <>
      <Content
        className="whiteBox shadow layoutPadding"
        style={{
          margin: '30px auto',
          width: '100%',
          maxWidth: '1500px',
          minHeight: '600px',
        }}
      >
        <div>
          <PageHeader
            onBack={() => window.history.back()}
            title={DATATABLE_TITLE}
            ghost={false}
            style={{
              padding: '20px 0px',
            }}
            extra={[
              <Button onClick={handelDataTableLoad} key={`${uniqueId()}`} icon={<RedoOutlined />}>
                {translate('Refresh')}
              </Button>,
            ]}
          ></PageHeader>
        </div>
        <Table
          columns={columns}
          rowKey={(item) => item._id}
          dataSource={dataSource}
          pagination={pagination}
          loading={listIsLoading}
          onChange={handelDataTableLoad}
          expandable={{
            expandedRowRender: (record) => showNotification({ record }),
            rowExpandable: (record) => record.notification !== 'Not Expandable',
          }}
        />
      </Content>
    </>
  );
}

const showNotification = ({ record }) => {
  const switchView = (data) => {
    switch (typeof data) {
      case 'object':
        return showObject(data);
      case 'string':
        return data;
      default:
        return data.toString();
    }
  };
  const showObject = (data) => {
    const child = [];
    for (const key in data) {
      // eslint-disable-next-line no-prototype-builtins
      if (data.hasOwnProperty(key)) {
        const value = data[key];
        child.push(
          <div key={uniqueId()} className="sub-item">
            <h4>
              {key}: {switchView(value)}
            </h4>
          </div>
        );
      }
    }
    return child;
  };
  const results = [];
  for (const key in record.notification) {
    // eslint-disable-next-line no-prototype-builtins
    if (record.notification.hasOwnProperty(key)) {
      const value = record.notification[key];
      results.push(
        <div key={uniqueId()} className="item">
          <hr />
          <h4>KEY : {key}</h4>
          {() => {
            if (typeof value == 'object') {
              return 'Object';
            }
          }}
          <p>{switchView(value)}</p>
        </div>
      );
    }
  }

  return (
    <div>
      <h3>{record.type}</h3>
      {results}
    </div>
  );
};
