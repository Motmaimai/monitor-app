import React, { useEffect, useRef, useState } from 'react';

import { Button, Card, DatePicker, Form } from 'antd';

import { useDispatch, useSelector } from 'react-redux';

import useLanguage from '@/locale/useLanguage';
import { ProTable } from '@ant-design/pro-components';
import { generate as uniqueId } from 'shortid';
import { selectListItems } from '@/redux/monitor/selectors';
import { monitor } from '@/redux/monitor/actions';
import { formatDatetime, formatSizeUnits } from '@/utils/helpers';
import { center } from '@antv/g2plot/lib/plots/sankey/sankey';

export default function MonitorDeviceItem({ selectedItem }) {
  const translate = useLanguage();
  const entity = 'device-history';
  const { result: listResult, isLoading: listIsLoading } = useSelector(selectListItems);
  const { pagination, items: dataSource } = listResult;
  const [options, setOptions] = useState();

  const dispatch = useDispatch();

  const handelDataTableLoad = (pagination) => {
    const option = { ...options, page: pagination.current || 1, items: pagination.pageSize || 10 };
    setOptions(option);
  };

  const onSearch = (value) => {
    const option = { page: pagination.current || 1, items: pagination.pageSize || 10, ...value };
    setOptions(option);
  };

  useEffect(() => {
    const option = {
      page: pagination.current || 1,
      items: pagination.pageSize || 10,
      ip4: selectedItem.ip4,
    };
    setOptions(option);
  }, [selectedItem]);

  useEffect(() => {
    dispatch(monitor.list({ entity, options }));
  }, [options]);

  const columns = [
    {
      title: translate('created'),
      dataIndex: 'created',
      render: (value) => {
        return formatDatetime(value);
      },
    },
    {
      title: translate('cpu'),
      children: [
        {
          title: translate('manufacturer'),
          dataIndex: ['cpu', 'manufacturer'],
          key: 'manufacturer',
        },
        {
          title: translate('brand'),
          dataIndex: ['cpu', 'brand'],
          key: 'brand',
        },
        {
          title: translate('cores'),
          dataIndex: ['cpu', 'cores'],
          key: 'cores',
        },
      ],
    },
    {
      title: translate('memory'),
      children: [
        {
          title: translate('size'),
          dataIndex: 'memory',
          key: 'size',
          render: (text) => {
            let result = '';
            text.forEach((element, index) => {
              result += `${formatSizeUnits(element.size)} ${index < text.length - 1 ? ' | ' : ''}`;
            });
            return result;
          },
        },
        {
          title: translate('bank'),
          dataIndex: 'memory',
          key: 'bank',
          render: (text) => {
            let result = '';
            text.forEach((element, index) => {
              result += `${element.bank} ${index < text.length - 1 ? ' | ' : ''}`;
            });
            return result;
          },
        },
        {
          title: translate('type'),
          dataIndex: 'memory',
          key: 'type',
          render: (text) => {
            let result = '';
            text.forEach((element, index) => {
              result += `${element.type} ${index < text.length - 1 ? ' | ' : ''}`;
            });
            return result;
          },
        },
      ],
    },
    {
      title: translate('disk'),
      children: [
        {
          title: translate('type'),
          dataIndex: 'disk',
          key: 'type',
          render: (text) => {
            let result = '';
            text.forEach((element, index) => {
              result += `${element.type} ${index < text.length - 1 ? ' | ' : ''}`;
            });
            return result;
          },
        },
        {
          title: translate('size'),
          dataIndex: 'disk',
          key: 'size',
          render: (text) => {
            let result = '';
            text.forEach((element, index) => {
              result += `${formatSizeUnits(element.size)} ${index < text.length - 1 ? ' | ' : ''}`;
            });
            return result;
          },
        },
      ],
    },
  ];

  return (
    <Card
      title={translate('device_history')}
      bordered={false}
      style={{ width: '100%', margin: '10px 0px 10px 0px' }}
    >
      <ProTable
        bordered={true}
        toolbar={{
          search: <SearchForm onSearch={onSearch} />,
        }}
        columns={columns}
        dataSource={dataSource}
        request={handelDataTableLoad}
        rowKey="key"
        pagination={{
          ...pagination,
          showSizeChanger: true,
        }}
        filter={false}
        search={false}
        loading={listIsLoading}
      />
    </Card>
  );
}

const SearchForm = ({ onSearch }) => {
  const translate = useLanguage();
  const { RangePicker } = DatePicker;
  const onSubmit = (value) => {
    onSearch(value);
  };
  return (
    <Form layout="inline" onFinish={onSubmit}>
      <Form.Item
        label={translate('date')}
        name="created"
        rules={[
          {
            required: true,
            message: 'Please input!',
          },
        ]}
      >
        <RangePicker />
      </Form.Item>
      <Button type="primary" htmlType="submit">
        {translate('search')}
      </Button>
    </Form>
  );
};
