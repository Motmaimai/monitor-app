import { monitor } from '@/redux/monitor/actions';
import { selectListItems, selectReadItem } from '@/redux/monitor/selectors';
import { useEffect, useLayoutEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Button, Card, Form, Table, DatePicker, Space } from 'antd';
import { generate as uniqueId } from 'shortid';
import { ProTable } from '@ant-design/pro-components';
import useLanguage from '@/locale/useLanguage';

export default function EventLog({ selectedItem }) {
  const entity = 'ups-event-log';
  const { result: listResult, isLoading: listIsLoading } = useSelector(selectListItems);
  const { pagination, items: dataSource } = listResult;
  const [options, setOptions] = useState();

  const dispatch = useDispatch();

  const columns = [
    {
      title: 'Date',
      dataIndex: 'date',
      key: 'date',
    },
    {
      title: 'Time',
      dataIndex: 'time',
      key: 'time',
    },
    {
      title: 'User',
      dataIndex: 'user',
      key: 'user',
    },
    {
      title: 'Event',
      dataIndex: 'event',
      key: 'event',
    },
  ];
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
      ups: selectedItem._id,
    };
    setOptions(option);
  }, [selectedItem]);

  useEffect(() => {
    dispatch(monitor.list({ entity, options }));
  }, [options]);

  return (
    <>
      <Card title="Search Form"></Card>
      <Card title="Event Log Ups">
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
    </>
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
