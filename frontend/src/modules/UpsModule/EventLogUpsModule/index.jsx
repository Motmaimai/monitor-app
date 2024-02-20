import NotFound from '@/components/NotFound';
import { MonitorLayout } from '@/layout';

import PageLoader from '@/components/PageLoader';
import { monitor } from '@/redux/monitor/actions';
import { selectListItems, selectReadItem } from '@/redux/monitor/selectors';
import { useEffect, useLayoutEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useParams, useNavigate } from 'react-router-dom';
import { request } from '@/request';
import { Button, Card, Form, Table, DatePicker, Space } from 'antd';
import { generate as uniqueId } from 'shortid';
import { ArrowDownOutlined, ReloadOutlined, SearchOutlined } from '@ant-design/icons';

const { RangePicker } = DatePicker;

export default function EventLogUpsModule({ config }) {
  const dispatch = useDispatch();
  const { id } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [optionList, setOptionList] = useState();
  const [form] = Form.useForm();

  const { result: currentResult, isSuccess, isLoading = true } = useSelector(selectReadItem);

  const { result: listResult, isLoading: listIsLoading } = useSelector(selectListItems);
  const { pagination, items: dataSource } = listResult;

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

  const handShowSizeChange = (page, pageSize) => {
    let options = { ...optionList, page: page, items: pageSize };
    setOptionList(options);
  };

  const handelDataTableLoad = (pagination) => {
    const options = {
      ...optionList,
      page: pagination.current || 1,
      items: pagination.pageSize,
      total: pagination.total,
    };
    setOptionList(options);
  };

  const onFinish = (fieldsValue) => {
    if (fieldsValue.datetime !== undefined) {
      const options = {
        ...optionList,
        page: pagination.current || 1,
        items: pagination.pageSize,
        total: pagination.total,
      };
      options.start_date = fieldsValue?.datetime[0];
      options.end_date = fieldsValue?.datetime[1];
      setOptionList(options);
    }
  };

  useLayoutEffect(() => {
    dispatch(monitor.read({ entity: config.entity, id }));
  }, [id]);

  useEffect(() => {
    setLoading(false);
  }, [dataSource]);

  useEffect(() => {
    const options = optionList;
    let entity = 'ups-event-log';
    dispatch(monitor.list({ entity, options }));
  }, [optionList]);

  useEffect(() => {}, [currentResult]);

  const handReload = () => {
    const options = {
      ...optionList,
      page: pagination.current || 1,
      items: pagination.pageSize,
      total: pagination.total,
    };
    setOptionList(options);
  };

  const loadEventLog = () => {
    request
      .post({
        entity: `/ups/html/login/${id}`,
      })
      .then((response) => {
        let array = response.result.split('/');
        request
          .post({
            entity: `ups/html/table/${id}`,
            jsonData: {
              url: `http://${currentResult.ip}/NMC/${array[2]}/eventweb.htm`,
            },
          })
          .then((response) => {
            let options = { page: 1, items: 10 };
            setOptionList(options);
          });
      });
  };

  if (isLoading) {
    return (
      <MonitorLayout>
        <PageLoader />
      </MonitorLayout>
    );
  } else
    return (
      <MonitorLayout>
        {isSuccess ? (
          <>
            <Card title="Search Form">
              <Form
                form={form}
                layout="vertical"
                name="basic"
                initialValues={{
                  remember: true,
                }}
                onFinish={onFinish}
                // onFinishFailed={onFinishFailed}
                autoComplete="off"
              >
                <Form.Item
                  label="Date Time"
                  name="datetime"
                  rules={[
                    {
                      required: true,
                      message: 'Please input your datetime!',
                    },
                  ]}
                >
                  <RangePicker />
                </Form.Item>

                <div
                  style={{
                    textAlign: 'right',
                  }}
                >
                  <Space size="small">
                    <Button icon={<SearchOutlined />} type="primary" htmlType="submit">
                      Search
                    </Button>
                    <Button
                      icon={<ArrowDownOutlined />}
                      type="primary"
                      onClick={() => {
                        loadEventLog();
                      }}
                    >
                      Download data
                    </Button>
                    <Button
                      icon={<ReloadOutlined />}
                      onClick={() => {
                        handReload();
                      }}
                    >
                      Reload
                    </Button>
                    <Button
                      onClick={() => {
                        form.resetFields();
                      }}
                    >
                      Clear
                    </Button>
                  </Space>
                </div>
              </Form>
            </Card>
            <Card title="Event Log Ups">
              <Table
                key={uniqueId()}
                rowKey={(item) => item._id}
                loading={loading}
                scroll={{ x: 1300 }}
                dataSource={dataSource}
                columns={columns}
                pagination={{
                  pageSize: pagination.pageSize,
                  total: pagination.total,
                  current: pagination.current,
                  onShowSizeChange: handShowSizeChange,
                  showSizeChanger: true,
                }}
                onChange={handelDataTableLoad}
              />
            </Card>
          </>
        ) : (
          <NotFound entity={config.entity} />
        )}
      </MonitorLayout>
    );
}
